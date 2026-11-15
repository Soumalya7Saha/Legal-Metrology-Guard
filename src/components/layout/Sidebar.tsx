import {
  ClipboardList,
  LayoutDashboard,
  ScanLine,
  Settings2,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAppContext } from '@/context/AppContext';
import { hasPermission } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import { RoleSwitcher } from './RoleSwitcher';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { role, storageMode } = useAppContext();
  const location = useLocation();
  const canManageRules = hasPermission(role, 'canManageRules');
  const canScan = hasPermission(role, 'canScan');

  const items = [
    { to: '/', label: 'Inspection Overview', icon: LayoutDashboard, disabled: false },
    { to: '/scan', label: 'Package Scanner', icon: ScanLine, disabled: !canScan },
    { to: '/history', label: 'Inspection Registry', icon: ClipboardList, disabled: false },
    { to: '/admin', label: 'Rules & Audit Log', icon: Settings2, disabled: !canManageRules },
  ];

  const navContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="pb-3 mb-3 border-b border-[#E2E8F0]">
          <p className="text-xs font-semibold text-[#0B2545]">
            Directorate of Legal Metrology
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Dept. of Consumer Affairs · LM(PC) Rules, 2011
          </p>
        </div>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            if (item.disabled) {
              return (
                <div
                  key={item.to}
                  title="Requires higher demo role"
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium text-[#94A3B8] cursor-not-allowed"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            }

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-colors',
                  active
                    ? 'bg-[#0B2545] text-white'
                    : 'text-[#334155] hover:bg-[#F4F7FB] hover:text-[#0B2545]'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <RoleSwitcher />
      </div>

      <div className="pt-4 mt-4 border-t border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
        <div className="font-medium text-[#1E293B]">
          Persistence: {storageMode === 'mongodb' ? 'MongoDB Atlas' : 'Local Browser Fallback'}
        </div>
        <p className="leading-snug">
          Deterministic engine evaluates compliance; AI provides advisory explanation only.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-[256px] shrink-0 bg-white border-r border-[#E2E8F0] min-h-[calc(100vh-4.25rem)]">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-white border-r border-[#E2E8F0] h-full overflow-y-auto shadow-xl">
            {navContent}
          </div>
          <div
            className="flex-1 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
        </div>
      )}
    </>
  );
}
