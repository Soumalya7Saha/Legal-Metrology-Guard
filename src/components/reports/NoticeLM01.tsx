import { NationalEmblem } from '@/components/layout/NationalEmblem';
import { StatusBadge } from '@/components/compliance/StatusBadge';
import { ReportGenerator } from '@/services/compliance/ReportGenerator';
import type { Inspection } from '@/types';
import { DigitalSignatureSeal } from './DigitalSignatureSeal';
import { QRStamp } from './QRStamp';

export function NoticeLM01({ inspection }: { inspection: Inspection }) {
  const notice = ReportGenerator.buildNotice(inspection);

  const keyFields = inspection.declarations.filter((f) =>
    [
      'productName',
      'commodityName',
      'netQuantity',
      'netQuantityUnit',
      'mrp',
      'mrpTaxClause',
      'unitSalePrice',
      'manufacturerName',
      'manufacturerAddress',
      'pincode',
      'countryOfOrigin',
      'packerImporterName',
      'customerCarePhone',
      'customerCareEmail',
      'mfgDate',
      'expiryDate',
      'batchNumber',
      'fssaiLicense',
    ].includes(f.key)
  );

  return (
    <article className="print-sheet bg-white border border-[#CBD5E1] rounded-lg max-w-[900px] mx-auto p-6 sm:p-8 space-y-6 text-[#0F172A]">
      {/* Tricolor top rule */}
      <div className="grid grid-cols-3 h-1.5 w-full" aria-hidden="true">
        <div className="bg-[#FF9933]" />
        <div className="bg-slate-100" />
        <div className="bg-[#138808]" />
      </div>

      {/* Statutory Letterhead */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-[#0B2545]">
        <div className="flex items-start gap-3.5">
          <NationalEmblem className="w-12 h-12 text-[#0B2545] shrink-0" />
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#475569]">
              GOVERNMENT OF INDIA · MINISTRY OF CONSUMER AFFAIRS
            </p>
            <h1 className="font-display text-xl font-bold text-[#0B2545] mt-0.5">
              Directorate of Legal Metrology
            </h1>
            <p className="text-xs font-medium text-[#1E293B] mt-0.5">
              Form LM-01 · Statutory Packaged Commodity Inspection &amp; Show-Cause Notice
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="text-right text-xs space-y-1">
            <div>
              <span className="text-[#64748B]">Notice No: </span>
              <span className="font-mono font-bold text-[#0B2545]">{notice.noticeNumber}</span>
            </div>
            <div>
              <span className="text-[#64748B]">Date: </span>
              <span className="font-mono font-medium">{notice.issueDateFormatted}</span>
            </div>
            <div>
              <span className="text-[#64748B]">Score: </span>
              <span className="font-mono font-bold tabular-nums">{inspection.result.score}/100</span>
            </div>
            <div className="pt-1">
              <StatusBadge status={inspection.result.status} />
            </div>
          </div>
          <QRStamp matrix={notice.qrMatrix} verificationHash={notice.verificationHash} />
        </div>
      </div>

      {/* Statutory Citation */}
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3.5 text-xs space-y-1">
        <div className="font-semibold text-[#0B2545]">{notice.sectionCited}</div>
        <p className="text-[#334155] leading-relaxed">{notice.statutorySummary}</p>
      </div>

      {/* Evidence Photo & Subject Commodity */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 print-break-inside-avoid">
        <div className="md:col-span-5 border border-[#CBD5E1] rounded overflow-hidden bg-slate-50">
          <div className="px-3 py-1.5 bg-[#0B2545] text-white text-[11px] font-semibold">
            Exhibit A — Package Label Photograph
          </div>
          <img
            src={inspection.imageUrl}
            alt={`Evidence label for ${inspection.productName}`}
            referrerPolicy="no-referrer"
            className="w-full h-auto block"
          />
        </div>

        <div className="md:col-span-7 border border-[#CBD5E1] rounded overflow-hidden">
          <div className="px-3 py-1.5 bg-[#0B2545] text-white text-[11px] font-semibold">
            Statutory Declarations Schedule
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              {keyFields.map((field) => (
                <tr key={field.key} className="border-b border-[#E2E8F0] last:border-b-0">
                  <td className="px-3 py-1.5 font-medium text-[#475569] w-2/5 bg-[#F8FAFC]">
                    {field.label}
                  </td>
                  <td className="px-3 py-1.5 font-mono text-[#0F172A] break-words">
                    {typeof field.value === 'boolean'
                      ? field.value
                        ? 'Yes (Declared)'
                        : 'No (Omitted)'
                      : field.value !== null && field.value !== ''
                        ? String(field.value)
                        : '— (Not Detected)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Broken Rules Matrix */}
      <div className="print-break-inside-avoid">
        <h2 className="text-sm font-bold text-[#0B2545] mb-2">
          Contravention / Non-Conformity Matrix ({inspection.result.violations.length})
        </h2>
        {inspection.result.violations.length === 0 ? (
          <div className="border border-emerald-200 bg-emerald-50 rounded p-4 text-xs text-emerald-900">
            No statutory contraventions detected across {inspection.result.passedRules.length} evaluated rules under LM(PC) Rules, 2011.
          </div>
        ) : (
          <div className="border border-[#CBD5E1] rounded overflow-hidden">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#0B2545] text-white text-left">
                  <th className="px-3 py-2 font-semibold">Rule Ref</th>
                  <th className="px-3 py-2 font-semibold">Severity</th>
                  <th className="px-3 py-2 font-semibold">Detected vs Required</th>
                  <th className="px-3 py-2 font-semibold">Directed Action</th>
                </tr>
              </thead>
              <tbody>
                {inspection.result.violations.map((v) => (
                  <tr key={v.ruleId} className="border-t border-[#E2E8F0] align-top">
                    <td className="px-3 py-2 font-mono font-semibold text-[#0B2545] whitespace-nowrap">
                      {v.ruleRef}
                    </td>
                    <td className="px-3 py-2 font-semibold whitespace-nowrap">
                      {v.severity}
                    </td>
                    <td className="px-3 py-2 space-y-1">
                      <div>
                        <span className="font-semibold text-[#B91C1C]">Found: </span>
                        <span className="font-mono">{v.detected}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#0B2545]">Expected: </span>
                        <span>{v.expected}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-[#334155]">{v.recommendedAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Advisory Disclaimer & Signature Seal */}
      <div className="print-break-inside-avoid space-y-3">
        <p className="text-[11px] text-[#64748B] leading-relaxed border-t border-[#E2E8F0] pt-3">
          Note: Automated OCR extraction and narrative summaries are advisory aids only. All compliance scores and violations above are computed deterministically by the LMPC Rules 2011 verification engine and require authentication by an authorized Legal Metrology Officer prior to legal enforcement.
        </p>
        <DigitalSignatureSeal
          inspectorRole={inspection.inspectorRole}
          dateStr={notice.issueDateFormatted}
          verificationHash={notice.verificationHash}
        />
      </div>
    </article>
  );
}
