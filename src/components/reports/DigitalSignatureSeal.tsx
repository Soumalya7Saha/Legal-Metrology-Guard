export function DigitalSignatureSeal({
  inspectorRole,
  dateStr,
  verificationHash,
}: {
  inspectorRole: string;
  dateStr: string;
  verificationHash: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border border-[#CBD5E1] rounded bg-[#F8FAFC] p-3">
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-[#0B2545] shrink-0" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
          <path d="M22 33L29 40L43 24" stroke="#138808" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="text-xs">
          <div className="font-semibold text-[#0B2545]">
            Digitally Authenticated Inspection Record
          </div>
          <div className="text-[#475569] mt-0.5">
            Role: {inspectorRole} · Issued: {dateStr}
          </div>
          <div className="font-mono text-[11px] text-[#64748B] mt-0.5">
            Checksum: {verificationHash}
          </div>
        </div>
      </div>

      <div className="text-right text-xs">
        <div className="font-semibold text-[#0B2545]">Legal Metrology Officer</div>
        <div className="text-[11px] text-[#64748B]">Department of Consumer Affairs</div>
      </div>
    </div>
  );
}
