import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ComplianceStatus } from '@/types';

const CONFIG: Record<
  ComplianceStatus,
  { label: string; textClass: string; borderClass: string; bgClass: string; Icon: typeof CheckCircle2 }
> = {
  COMPLIANT: {
    label: 'COMPLIANT',
    textClass: 'text-[#15803D]',
    borderClass: 'border-[#BBF7D0]',
    bgClass: 'bg-[#F0FDF4]',
    Icon: CheckCircle2,
  },
  NEEDS_REVIEW: {
    label: 'NEEDS REVIEW',
    textClass: 'text-[#B45309]',
    borderClass: 'border-[#FDE68A]',
    bgClass: 'bg-[#FFFBEB]',
    Icon: AlertTriangle,
  },
  NON_COMPLIANT: {
    label: 'NON-COMPLIANT',
    textClass: 'text-[#B91C1C]',
    borderClass: 'border-[#FECACA]',
    bgClass: 'bg-[#FEF2F2]',
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: ComplianceStatus }) {
  const { label, textClass, borderClass, bgClass, Icon } = CONFIG[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold tracking-wide whitespace-nowrap',
        textClass,
        borderClass,
        bgClass
      )}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
