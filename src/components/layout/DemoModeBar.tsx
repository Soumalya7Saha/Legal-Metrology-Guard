import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import { DEMO_PRODUCTS } from '@/data/mockProducts';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function DemoModeBar() {
  const { loadDemoProduct } = useAppContext();
  const navigate = useNavigate();

  const handleSelect = (demoId: string) => {
    const inspection = loadDemoProduct(demoId);
    if (inspection) {
      navigate(`/results/${inspection.id}`);
    }
  };

  return (
    <section
      aria-label="Offline Demo Scenarios"
      className="no-print bg-white border-b border-[#E2E8F0] px-4 lg:px-6 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B2545] mr-2 whitespace-nowrap">
          <Play className="w-3.5 h-3.5 text-[#0066CC]" />
          <span>Offline Demo Scenarios:</span>
        </div>
        {DEMO_PRODUCTS.map((demo, index) => (
          <button
            key={demo.id}
            type="button"
            onClick={() => handleSelect(demo.id)}
            className={cn(
              'inline-flex items-center gap-2 px-2.5 py-1 rounded border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC]',
              'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] hover:border-[#0066CC] hover:bg-white'
            )}
            title={demo.testFocus}
          >
            <span className="font-mono text-[11px] text-[#64748B]">0{index + 1}</span>
            <span>{demo.shortTitle}</span>
            <span
              className={cn(
                'font-mono text-[11px] font-semibold tabular-nums',
                demo.expectedScore >= 90
                  ? 'text-[#15803D]'
                  : demo.expectedScore >= 70
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]'
              )}
            >
              {demo.expectedScore}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
