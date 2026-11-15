import { useEffect, useRef } from 'react';
import { DECLARATION_FIELDS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { DeclarationKey, ExtractedField } from '@/types';
import { ConfidenceBadge } from './ConfidenceBadge';

export interface DeclarationFocusRequest {
  key: DeclarationKey;
  seq: number;
}

interface DeclarationFormProps {
  fields: ExtractedField[];
  activeKey: DeclarationKey | null;
  hoveredKey?: DeclarationKey | null;
  focusRequest?: DeclarationFocusRequest | null;
  onFocusKey: (key: DeclarationKey | null) => void;
  onHoverKey?: (key: DeclarationKey | null) => void;
  onFieldChange: (key: DeclarationKey, value: string | boolean | number | null) => void;
  readOnly?: boolean;
}

const SECTION_LABELS: Record<string, string> = {
  commodity: '01. Commodity & Net Quantity Declarations',
  pricing: '02. Retail Sale Price (MRP) & Unit Sale Price',
  manufacturer: '03. Manufacturer, Packer & Importer Premises',
  grievance: '04. Consumer Care & Grievance Redressal',
  traceability: '05. Dates, Batch & FSSAI Traceability',
};

export function DeclarationForm({
  fields,
  activeKey,
  hoveredKey = null,
  focusRequest = null,
  onFocusKey,
  onHoverKey,
  onFieldChange,
  readOnly = false,
}: DeclarationFormProps) {
  const formRef = useRef<HTMLDivElement | null>(null);
  const byKey = new Map(fields.map((f) => [f.key, f]));
  const sections = ['commodity', 'pricing', 'manufacturer', 'grievance', 'traceability'] as const;

  useEffect(() => {
    if (!focusRequest) return;
    const container = formRef.current;
    if (!container) return;

    const wrapper = container.querySelector<HTMLElement>(
      `[data-field-key="${focusRequest.key}"]`
    );
    const input = document.getElementById(`field-${focusRequest.key}`) as
      | HTMLInputElement
      | null;

    if (wrapper) {
      wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (input && !input.disabled) {
      input.focus({ preventScroll: true });
    }
  }, [focusRequest]);

  return (
    <div ref={formRef} className="space-y-6">
      {sections.map((section) => {
        const metas = DECLARATION_FIELDS_META.filter((m) => m.section === section);
        return (
          <div key={section} className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <h3 className="text-sm font-semibold text-[#0B2545] pb-3 mb-4 border-b border-[#E2E8F0]">
              {SECTION_LABELS[section]}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metas.map((meta) => {
                const field = byKey.get(meta.key);
                const val = field?.value ?? '';
                const isActive = activeKey === meta.key;
                const isHovered = hoveredKey === meta.key && !isActive;
                const isLowConf = field && field.confidence < 0.6 && field.source === 'ocr';

                return (
                  <div
                    key={meta.key}
                    data-field-key={meta.key}
                    onMouseEnter={() => {
                      if (onHoverKey) {
                        onHoverKey(meta.key);
                      } else {
                        onFocusKey(meta.key);
                      }
                    }}
                    onMouseLeave={() => {
                      if (onHoverKey) {
                        onHoverKey(null);
                      } else {
                        onFocusKey(null);
                      }
                    }}
                    className={cn(
                      'rounded-md p-2.5 border transition-colors',
                      isActive
                        ? 'border-[#0066CC] ring-2 ring-[#0066CC]/20 bg-[#EFF6FF]/60'
                        : isHovered
                          ? 'border-[#0284C7] bg-[#EFF6FF]/35'
                          : isLowConf
                            ? 'border-[#F59E0B] bg-[#FFFBEB]/40'
                            : 'border-[#E2E8F0] bg-[#F8FAFC]/50'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor={`field-${meta.key}`}
                        className="text-xs font-medium text-[#1E293B]"
                      >
                        {meta.label}
                      </label>
                      {field && (
                        <ConfidenceBadge confidence={field.confidence} source={field.source} />
                      )}
                    </div>

                    {meta.inputType === 'boolean' ? (
                      <label className="inline-flex items-center gap-2 text-xs text-[#1E293B] cursor-pointer">
                        <input
                          id={`field-${meta.key}`}
                          type="checkbox"
                          disabled={readOnly}
                          checked={Boolean(val)}
                          onFocus={() => onFocusKey(meta.key)}
                          onChange={(e) => onFieldChange(meta.key, e.target.checked)}
                          className="w-4 h-4 rounded border-[#CBD5E1] text-[#0B2545] focus:ring-[#0066CC]"
                        />
                        <span>{Boolean(val) ? 'Declared / Yes' : 'Not Declared / No'}</span>
                      </label>
                    ) : (
                      <input
                        id={`field-${meta.key}`}
                        type={meta.inputType === 'number' ? 'number' : 'text'}
                        step={meta.inputType === 'number' ? '0.1' : undefined}
                        disabled={readOnly}
                        value={val === null ? '' : String(val)}
                        placeholder={meta.placeholder}
                        onFocus={() => onFocusKey(meta.key)}
                        onChange={(e) => {
                          const nextVal =
                            meta.inputType === 'number'
                              ? e.target.value === ''
                                ? null
                                : Number(e.target.value)
                              : e.target.value;
                          onFieldChange(meta.key, nextVal);
                        }}
                        className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#0066CC] focus:outline-none disabled:bg-slate-100 disabled:text-[#64748B]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

