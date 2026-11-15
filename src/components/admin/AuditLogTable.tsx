import { useMemo, useState } from 'react';
import { formatIndianDateTime } from '@/lib/utils';
import type { AuditAction, AuditEntry } from '@/types';

const ACTION_OPTIONS: Array<'ALL' | AuditAction> = [
  'ALL',
  'SCAN',
  'FIELD_EDIT',
  'RULE_CHANGE',
  'NOTICE_DOWNLOAD',
  'DELETE',
];

export function AuditLogTable({ entries }: { entries: AuditEntry[] }) {
  const [actionFilter, setActionFilter] = useState<'ALL' | AuditAction>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (actionFilter !== 'ALL' && entry.action !== actionFilter) return false;
      if (!q) return true;
      return (
        entry.target.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q)
      );
    });
  }, [entries, actionFilter, query]);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-sm font-semibold text-[#0B2545]">Security &amp; Compliance Audit Log</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Tracks every scan, manual field override, Gazette rule change, notice print, and deletion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by target or details..."
            aria-label="Filter audit logs"
            className="rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#0066CC] focus:outline-none"
          />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as 'ALL' | AuditAction)}
            aria-label="Filter by audit action"
            className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E293B]"
          >
            {ACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'ALL' ? 'All Actions' : opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#64748B]">
          No audit entries match the current filter criteria.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-left text-[#475569]">
                <th className="px-4 py-2.5 font-semibold">Timestamp</th>
                <th className="px-4 py-2.5 font-semibold">Actor</th>
                <th className="px-4 py-2.5 font-semibold">Action</th>
                <th className="px-4 py-2.5 font-semibold">Target</th>
                <th className="px-4 py-2.5 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((entry) => (
                <tr key={entry.id} className="border-b border-[#E2E8F0] last:border-b-0">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[#475569] whitespace-nowrap tabular-nums">
                    {formatIndianDateTime(entry.timestamp)}
                  </td>
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#0B2545] whitespace-nowrap">
                    {entry.actor}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#0066CC] whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#1E293B] whitespace-nowrap">
                    {entry.target}
                  </td>
                  <td className="px-4 py-2.5 text-[#334155]">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
