import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { ROLE_PERMISSIONS } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

const ROLES: Role[] = ['ADMIN', 'INSPECTOR', 'VIEWER'];

export function RoleSwitcher() {
  const { role, setRole } = useAppContext();

  return (
    <div className="border-t border-[#E2E8F0] pt-4 mt-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B2545] mb-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
        <span>Demo Role Switcher</span>
      </div>
      <p className="text-[11px] leading-snug text-[#64748B] mb-2.5">
        Client-side RBAC preview only — NOT real authentication.
      </p>
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F7FB] border border-[#E2E8F0] rounded-md" role="group" aria-label="Demo role selector">
        {ROLES.map((item) => {
          const active = role === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className={cn(
                'px-2 py-1.5 text-[11px] font-semibold rounded whitespace-nowrap transition-colors cursor-pointer',
                active
                  ? 'bg-[#0B2545] text-white'
                  : 'text-[#475569] hover:text-[#0B2545] hover:bg-white'
              )}
            >
              {item}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-[#64748B] mt-2 leading-relaxed">
        {ROLE_PERMISSIONS[role].description}
      </p>
    </div>
  );
}
