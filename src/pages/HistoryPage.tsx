import { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Button } from '@/components/ui/Button';
import { useAppContext } from '@/context/AppContext';
import { hasPermission } from '@/lib/rbac';
import { escapeCsvCell, formatIndianDateTime } from '@/lib/utils';
import type { CommodityCategory, ComplianceStatus } from '@/types';

type SortKey = 'updatedAt' | 'score' | 'productName';

export function HistoryPage() {
  const { inspections, role, deleteInspection } = useAppContext();
  const navigate = useNavigate();
  const canDelete = hasPermission(role, 'canDeleteInspection');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplianceStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | CommodityCategory>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = inspections.filter((item) => {
      if (statusFilter !== 'ALL' && item.result.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && item.commodityType !== categoryFilter) return false;

      if (dateFrom) {
        const itemDate = item.updatedAt.slice(0, 10);
        if (itemDate < dateFrom) return false;
      }
      if (dateTo) {
        const itemDate = item.updatedAt.slice(0, 10);
        if (itemDate > dateTo) return false;
      }

      if (!q) return true;
      const mfg = String(
        item.declarations.find((d) => d.key === 'manufacturerName')?.value ?? ''
      ).toLowerCase();
      return (
        item.productName.toLowerCase().includes(q) ||
        item.inspectionNumber.toLowerCase().includes(q) ||
        mfg.includes(q)
      );
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'score') {
        cmp = a.result.score - b.result.score;
      } else if (sortKey === 'productName') {
        cmp = a.productName.localeCompare(b.productName);
      } else {
        cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [inspections, query, statusFilter, categoryFilter, dateFrom, dateTo, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((p) => !p);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Inspection Number',
      'Product Name',
      'Commodity Category',
      'Score',
      'Status',
      'Violations Count',
      'Violation Refs',
      'Inspector Role',
      'Updated At',
    ];

    const rows = filtered.map((item) => [
      escapeCsvCell(item.inspectionNumber),
      escapeCsvCell(item.productName),
      escapeCsvCell(item.commodityType),
      escapeCsvCell(item.result.score),
      escapeCsvCell(item.result.status),
      escapeCsvCell(item.result.violations.length),
      escapeCsvCell(item.result.violations.map((v) => v.ruleRef).join('; ')),
      escapeCsvCell(item.inspectorRole),
      escapeCsvCell(item.updatedAt),
    ]);

    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join(
      '\r\n'
    );

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legal-metrology-inspections-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B2545]">
            Inspection Registry
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Search, filter, audit, and export packaged commodity inspection records.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={filtered.length === 0}>
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product, ID, manufacturer..."
          aria-label="Search inspections"
          className="rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#0066CC] focus:outline-none"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ComplianceStatus)}
          aria-label="Filter by compliance status"
          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E293B]"
        >
          <option value="ALL">All Statuses</option>
          <option value="COMPLIANT">COMPLIANT</option>
          <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
          <option value="NON_COMPLIANT">NON-COMPLIANT</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | CommodityCategory)}
          aria-label="Filter by commodity category"
          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E293B]"
        >
          <option value="ALL">All Categories</option>
          <option value="FOOD">FOOD</option>
          <option value="COSMETIC">COSMETIC</option>
          <option value="HOUSEHOLD">HOUSEHOLD</option>
          <option value="SUPPLEMENT">SUPPLEMENT</option>
          <option value="OTHER">OTHER</option>
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label="Filter from date"
          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E293B]"
        />

        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label="Filter to date"
          className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#1E293B]"
        />
      </div>

      {/* Registry Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-[#0B2545]">No matching inspections found</div>
            <p className="text-xs text-[#64748B]">
              Clear filters or scan a new product label to populate the registry.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse" aria-label="Inspection history table">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="px-4 py-3 font-semibold">Inspection No</th>
                  <th className="px-4 py-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('productName')}
                      className="inline-flex items-center gap-1 hover:text-[#0B2545] cursor-pointer"
                    >
                      <span>Product &amp; Category</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('score')}
                      className="inline-flex items-center gap-1 hover:text-[#0B2545] cursor-pointer"
                    >
                      <span>Score</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Violations</th>
                  <th className="px-4 py-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleSort('updatedAt')}
                      className="inline-flex items-center gap-1 hover:text-[#0B2545] cursor-pointer"
                    >
                      <span>Updated</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  {canDelete && <th className="px-4 py-3 font-semibold text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/results/${item.id}`)}
                    className="border-b border-[#E2E8F0] last:border-b-0 hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[#0B2545] whitespace-nowrap">
                      {item.inspectionNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1E293B]">{item.productName}</div>
                      <div className="text-[11px] text-[#64748B]">{item.commodityType}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#0B2545]">
                      {item.result.score}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.result.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[#475569] tabular-nums">
                      {item.result.violations.length === 0
                        ? 'None'
                        : item.result.violations.map((v) => v.ruleRef).join(', ')}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap tabular-nums">
                      {formatIndianDateTime(item.updatedAt)}
                    </td>
                    {canDelete && (
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Delete inspection ${item.inspectionNumber}`}
                          onClick={() => void deleteInspection(item.id)}
                          className="p-1.5 rounded text-[#64748B] hover:text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
