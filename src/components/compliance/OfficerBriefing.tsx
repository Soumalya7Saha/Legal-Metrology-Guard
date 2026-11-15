import { useState } from 'react';
import { Code2, Info, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { OfficerBriefing as OfficerBriefingType } from '@/types';
import { PromptDebuggerModal } from './PromptDebuggerModal';

interface OfficerBriefingProps {
  briefing: OfficerBriefingType;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

const SOURCE_TEXT: Record<OfficerBriefingType['source'], string> = {
  gemini: 'Gemini AI (gemini-4-hydrogen)',
  openrouter: 'OpenRouter LLM',
  'mock-fallback': 'Offline Advisory Engine',
};

export function OfficerBriefing({
  briefing,
  isRefreshing = false,
  onRefresh,
}: OfficerBriefingProps) {
  const [debugOpen, setDebugOpen] = useState(false);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h3 className="text-sm font-semibold text-[#0B2545]">
            AI Legal Metrology Officer Briefing
          </h3>
          <p className="text-[11px] text-[#64748B]">
            Risk Assessment: {briefing.riskLevel} · Source: {SOURCE_TEXT[briefing.source]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={onRefresh}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh AI'}</span>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setDebugOpen(true)}>
            <Code2 className="w-3.5 h-3.5" />
            <span>Prompt Debugger</span>
          </Button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>Advisory Only:</strong> {briefing.advisoryNotice}
        </span>
      </div>

      <p className="text-sm text-[#1E293B] leading-relaxed">{briefing.plainSummary}</p>

      <div>
        <div className="text-xs font-semibold text-[#0B2545] mb-1.5">
          Inspector Next Steps
        </div>
        <ul className="space-y-1.5 text-xs text-[#334155] list-disc pl-5">
          {briefing.inspectorNextSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      </div>

      <PromptDebuggerModal
        open={debugOpen}
        onClose={() => setDebugOpen(false)}
        promptUsed={briefing.promptUsed}
        rawResponse={briefing.rawResponse}
        source={briefing.source}
      />
    </div>
  );
}
