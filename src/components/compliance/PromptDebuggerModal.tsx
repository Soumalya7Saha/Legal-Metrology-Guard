import { Modal } from '@/components/ui/Modal';

interface PromptDebuggerModalProps {
  open: boolean;
  onClose: () => void;
  promptUsed: string;
  rawResponse?: string;
  source: 'gemini' | 'openrouter' | 'mock-fallback';
}

const SOURCE_LABELS: Record<PromptDebuggerModalProps['source'], string> = {
  gemini: 'Gemini (gemini-4-hydrogen)',
  openrouter: 'OpenRouter API',
  'mock-fallback': 'Offline Mock Advisory Fallback',
};

export function PromptDebuggerModal({
  open,
  onClose,
  promptUsed,
  rawResponse,
  source,
}: PromptDebuggerModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="LLM Prompt & Output Inspector"
      subtitle={`Source: ${SOURCE_LABELS[source]} · AI never decides pass/fail or scores`}
    >
      <div className="space-y-4">
        <div>
          <h3 className="text-xs font-semibold text-[#0B2545] mb-1.5">
            Exact Prompt Sent to Model
          </h3>
          <pre className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#1E293B] whitespace-pre-wrap break-words overflow-x-auto">
            {promptUsed}
          </pre>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-[#0B2545] mb-1.5">
            Raw Model Payload
          </h3>
          <pre className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#334155] whitespace-pre-wrap break-words overflow-x-auto">
            {rawResponse || '(No raw payload returned)'}
          </pre>
        </div>
      </div>
    </Modal>
  );
}
