import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Rule, RuleSeverity } from '@/types';

interface RuleToggleTableProps {
  rules: Rule[];
  onChangeRules: (nextRules: Rule[], changeSummary: string) => void;
  onResetDefaults: () => void;
}

const SEVERITIES: RuleSeverity[] = ['CRITICAL', 'MAJOR', 'MINOR'];

export function RuleToggleTable({
  rules,
  onChangeRules,
  onResetDefaults,
}: RuleToggleTableProps) {
  const toggleRule = (id: string) => {
    const target = rules.find((r) => r.id === id);
    const next = rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
    onChangeRules(
      next,
      `${target?.enabled ? 'Disabled' : 'Enabled'} rule ${target?.ruleRef || id}`
    );
  };

  const changeSeverity = (id: string, severity: RuleSeverity) => {
    const target = rules.find((r) => r.id === id);
    const next = rules.map((r) => (r.id === id ? { ...r, severity } : r));
    onChangeRules(next, `Updated ${target?.ruleRef || id} severity to ${severity}`);
  };

  const changeWeight = (id: string, rawWeight: number) => {
    const weight = Math.max(1, Math.min(50, Math.round(rawWeight || 1)));
    const target = rules.find((r) => r.id === id);
    const next = rules.map((r) => (r.id === id ? { ...r, weight } : r));
    onChangeRules(next, `Updated ${target?.ruleRef || id} penalty weight to ${weight}`);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-sm font-semibold text-[#0B2545]">
            Statutory Gazette Rules Engine Configurator
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Changes apply immediately to all live compliance re-evaluations. Rule 9 numeral heights are configurable defaults pending legal verification.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onResetDefaults}>
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Gazette defaults</span>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-left text-[#475569]">
              <th className="px-4 py-2.5 font-semibold">Active</th>
              <th className="px-4 py-2.5 font-semibold">Rule Ref</th>
              <th className="px-4 py-2.5 font-semibold">Statutory Check</th>
              <th className="px-4 py-2.5 font-semibold">Severity</th>
              <th className="px-4 py-2.5 font-semibold text-right">Weight (pts)</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr
                key={rule.id}
                className="border-b border-[#E2E8F0] last:border-b-0 hover:bg-[#F8FAFC]/60"
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => toggleRule(rule.id)}
                    aria-label={`Toggle rule ${rule.ruleRef}`}
                    className="w-4 h-4 rounded border-[#CBD5E1] text-[#0B2545] cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-[#0B2545] whitespace-nowrap">
                  {rule.ruleRef}
                </td>
                <td className="px-4 py-3 max-w-md">
                  <div className="font-medium text-[#1E293B]">{rule.title}</div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">{rule.description}</div>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={rule.severity}
                    aria-label={`Severity for ${rule.ruleRef}`}
                    onChange={(e) => changeSeverity(rule.id, e.target.value as RuleSeverity)}
                    className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs font-medium text-[#1E293B]"
                  >
                    {SEVERITIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    aria-label={`Weight for ${rule.ruleRef}`}
                    value={rule.weight}
                    onChange={(e) => changeWeight(rule.id, Number(e.target.value))}
                    className="w-16 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-right font-mono text-xs tabular-nums text-[#0B2545]"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
