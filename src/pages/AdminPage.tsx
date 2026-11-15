import { ShieldAlert } from 'lucide-react';
import { AuditLogTable } from '@/components/admin/AuditLogTable';
import { RuleToggleTable } from '@/components/admin/RuleToggleTable';
import { useAppContext } from '@/context/AppContext';
import { hasPermission } from '@/lib/rbac';

export function AdminPage() {
  const { role, rules, auditLogs, updateRules, resetRulesToDefaults } = useAppContext();
  const allowed = hasPermission(role, 'canManageRules');

  if (!allowed) {
    return (
      <div className="bg-white border border-amber-300 rounded-lg p-8 text-center max-w-xl mx-auto space-y-2">
        <ShieldAlert className="w-8 h-8 text-[#D97706] mx-auto" />
        <h1 className="text-lg font-semibold text-[#0B2545]">Admin Access Restricted</h1>
        <p className="text-xs text-[#64748B]">
          Current Demo Role (<strong>{role}</strong>) cannot modify Gazette rules or view the Security Audit Trail. Switch to <strong>ADMIN</strong> in the Demo Role Switcher to access this console.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B2545]">
          Gazette Rules Configurator &amp; Audit Trail
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Enable, disable, or reweight statutory checks and inspect the chronological security audit log.
        </p>
      </div>

      <RuleToggleTable
        rules={rules}
        onChangeRules={updateRules}
        onResetDefaults={resetRulesToDefaults}
      />

      <AuditLogTable entries={auditLogs} />
    </div>
  );
}
