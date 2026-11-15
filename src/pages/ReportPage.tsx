import { ArrowLeft, Printer } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { NoticeLM01 } from '@/components/reports/NoticeLM01';
import { Button } from '@/components/ui/Button';
import { useAppContext } from '@/context/AppContext';

export function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getInspectionById, logAudit } = useAppContext();

  const inspection = id ? getInspectionById(id) : undefined;

  if (!inspection) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center space-y-3">
        <h1 className="text-lg font-semibold text-[#0B2545]">Notice Record Not Found</h1>
        <Link to="/history" className="text-xs font-medium text-[#0066CC] hover:underline">
          Back to Inspection Registry
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    logAudit(
      'NOTICE_DOWNLOAD',
      `LM-01/${inspection.inspectionNumber}`,
      `Printed / exported Form LM-01 Notice for ${inspection.productName}`
    );
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-lg px-5 py-3">
        <Button variant="outline" size="sm" onClick={() => navigate(`/results/${inspection.id}`)}>
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Inspection</span>
        </Button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#64748B]">
            A4 print stylesheet enabled (headers &amp; chrome hidden on print)
          </span>
          <Button variant="primary" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </Button>
        </div>
      </div>

      <NoticeLM01 inspection={inspection} />
    </div>
  );
}
