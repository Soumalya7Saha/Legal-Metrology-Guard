import { cn } from '@/lib/utils';
import type { Violation } from '@/types';

export function ViolationCard({ violation }: { violation: Violation }) {
  const severityColor =
    violation.severity === 'CRITICAL'
      ? 'text-[#B91C1C] border-[#FECACA] bg-[#FEF2F2]'
      : violation.severity === 'MAJOR'
        ? 'text-[#B45309] border-[#FDE68A] bg-[#FFFBEB]'
        : 'text-[#1E40AF] border-[#BFDBFE] bg-[#EFF6FF]';

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#0B2545]">
              Rule {violation.ruleRef}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#B91C1C]">
              -{violation.penaltyDeduction} pts
            </span>
          </div>
          <h4 className="text-sm font-semibold text-[#0B2545] mt-0.5">
            {violation.title}
          </h4>
        </div>

        <span
          className={cn(
            'px-2 py-0.5 rounded border text-[11px] font-semibold tracking-wide',
            severityColor
          )}
        >
          {violation.severity}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
        <div>
          <div className="font-semibold text-[#64748B] mb-0.5">Detected on Label</div>
          <div className="font-mono text-[#B91C1C] break-words">{violation.detected}</div>
        </div>
        <div>
          <div className="font-semibold text-[#64748B] mb-0.5">Statutory Requirement</div>
          <div className="text-[#1E293B] break-words">{violation.expected}</div>
        </div>
      </div>

      <p className="text-xs text-[#334155] leading-relaxed">{violation.explanation}</p>

      <div className="text-xs text-[#0B2545] pt-2 border-t border-[#E2E8F0]">
        <span className="font-semibold">Recommended Officer Action: </span>
        <span>{violation.recommendedAction}</span>
      </div>
    </div>
  );
}
