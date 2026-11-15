import { ArrowRight, ClipboardList, Database, FileCheck2, ScanLine } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppContext } from '@/context/AppContext';
import { DEMO_PRODUCTS } from '@/data/mockProducts';
import { hasPermission } from '@/lib/rbac';
import { formatIndianDateTime } from '@/lib/utils';

export function DashboardPage() {
  const { inspections, role, storageMode, loadDemoProduct } = useAppContext();
  const navigate = useNavigate();
  const canScan = hasPermission(role, 'canScan');

  const total = inspections.length;
  const compliantCount = inspections.filter((i) => i.result.status === 'COMPLIANT').length;
  const nonCompliantCount = inspections.filter((i) => i.result.status === 'NON_COMPLIANT').length;
  const compliantPct = total > 0 ? Math.round((compliantCount / total) * 100) : 0;
  const nonCompliantPct = total > 0 ? Math.round((nonCompliantCount / total) * 100) : 0;
  const avgScore =
    total > 0
      ? Math.round(inspections.reduce((sum, i) => sum + i.result.score, 0) / total)
      : 0;

  const recent = [...inspections]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Storage mode banner when MongoDB is not configured */}
      {storageMode === 'localStorage' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-xs text-[#334155]">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#0066CC] shrink-0" />
            <span>
              <strong>Offline Persistence Active:</strong> MongoDB Atlas is not configured; inspections and audit trails are stored in browser localStorage.
            </span>
          </div>
          <Link to="/admin" className="text-[#0066CC] font-medium hover:underline">
            View Rules &amp; Audit
          </Link>
        </div>
      )}

      {/* Hero Header & Quick Actions */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0066CC] tracking-wide">
            Legal Metrology (Packaged Commodities) Rules, 2011 · SIH26034
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2545] mt-1 text-balance">
            Packaged Commodities Compliance Console
          </h1>
          <p className="text-sm text-[#475569] mt-2 leading-relaxed">
            Extract declarations from retail product labels, evaluate statutory compliance strictly through deterministic Gazette rules, and generate print-ready Form LM-01 Show-Cause Notices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button
            variant="primary"
            size="lg"
            disabled={!canScan}
            onClick={() => navigate('/scan')}
          >
            <ScanLine className="w-4 h-4" />
            <span>Scan Product Label</span>
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/history')}>
            <ClipboardList className="w-4 h-4" />
            <span>Inspection Registry</span>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="text-xs font-medium text-[#64748B]">Total Inspections</div>
          <div className="font-mono text-3xl font-bold text-[#0B2545] mt-1 tabular-nums">
            {total}
          </div>
          <div className="text-xs text-[#64748B] mt-1">Active registry records</div>
        </Card>

        <Card>
          <div className="text-xs font-medium text-[#64748B]">Compliant Rate</div>
          <div className="font-mono text-3xl font-bold text-[#15803D] mt-1 tabular-nums">
            {compliantPct}%
          </div>
          <div className="text-xs text-[#64748B] mt-1 tabular-nums">
            {compliantCount} of {total} packages (&ge;90 score)
          </div>
        </Card>

        <Card>
          <div className="text-xs font-medium text-[#64748B]">Non-Compliant Rate</div>
          <div className="font-mono text-3xl font-bold text-[#B91C1C] mt-1 tabular-nums">
            {nonCompliantPct}%
          </div>
          <div className="text-xs text-[#64748B] mt-1 tabular-nums">
            {nonCompliantCount} require Show-Cause Notice
          </div>
        </Card>

        <Card>
          <div className="text-xs font-medium text-[#64748B]">Average Compliance Score</div>
          <div className="font-mono text-3xl font-bold text-[#0B2545] mt-1 tabular-nums">
            {avgScore}/100
          </div>
          <div className="text-xs text-[#64748B] mt-1">Deterministic weighted index</div>
        </Card>
      </div>

      {/* Recent Inspections & Demo Scenarios */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-sm font-semibold text-[#0B2545]">Recent Inspections</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Click any inspection row to review bounding boxes, edit declarations, or print Form LM-01.
              </p>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0066CC] hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-left text-[#475569]">
                  <th className="px-4 py-2.5 font-semibold">Inspection No</th>
                  <th className="px-4 py-2.5 font-semibold">Commodity</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Score</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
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
                      <div className="text-[11px] text-[#64748B]">
                        {item.commodityType} · {item.result.violations.length} violation(s)
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#0B2545]">
                      {item.result.score}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.result.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap tabular-nums">
                      {formatIndianDateTime(item.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <FileCheck2 className="w-4 h-4 text-[#0B2545]" />
            <h2 className="text-sm font-semibold text-[#0B2545]">
              Offline Benchmark Scenarios
            </h2>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Test all statutory edge cases (GSR 779(E) USP, imported Rule 6(1)(b), SI unit violations, low-confidence shrink-sleeve glare) without any API key.
          </p>
          <div className="space-y-2">
            {DEMO_PRODUCTS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  const loaded = loadDemoProduct(demo.id);
                  if (loaded) navigate(`/results/${loaded.id}`);
                }}
                className="w-full text-left rounded-md border border-[#E2E8F0] p-3 hover:border-[#0066CC] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B2545]">{demo.productName}</span>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#0B2545]">
                    {demo.expectedScore}/100
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1">{demo.testFocus}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
