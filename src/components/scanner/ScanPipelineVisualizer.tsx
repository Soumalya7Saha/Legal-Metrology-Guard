import { CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { PIPELINE_STAGES } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface ScanPipelineVisualizerProps {
  currentStage: number; // 0 = idle, 1..7 active, 8 = complete
}

export function ScanPipelineVisualizer({ currentStage }: ScanPipelineVisualizerProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#0B2545]">
            7-Stage Inspection Pipeline
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            OCR extracts label text; deterministic rule engine computes compliance score.
          </p>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#0B2545]">
          {Math.min(currentStage, 7)} / 7
        </span>
      </div>

      <ol className="space-y-2.5">
        {PIPELINE_STAGES.map((stage) => {
          const done = currentStage > stage.id;
          const active = currentStage === stage.id;

          return (
            <li
              key={stage.id}
              className={cn(
                'flex items-start gap-3 px-3 py-2 rounded-md border transition-colors',
                done
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : active
                    ? 'border-[#0066CC] bg-[#EFF6FF]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
              )}
            >
              <div className="mt-0.5 shrink-0">
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                ) : active ? (
                  <Loader2 className="w-4 h-4 text-[#0066CC] animate-spin" />
                ) : (
                  <Circle className="w-4 h-4 text-[#94A3B8]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B2545]">
                    0{stage.id}. {stage.label}
                  </span>
                  <span className="text-[11px] font-mono text-[#64748B]">
                    {done ? 'Done' : active ? 'Running' : 'Pending'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-0.5">{stage.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
