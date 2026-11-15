import type { Role } from '@/types';

export interface RolePermissions {
  canScan: boolean;
  canEditFields: boolean;
  canGenerateReport: boolean;
  canDeleteInspection: boolean;
  canManageRules: boolean;
  canViewAuditLog: boolean;
  label: string;
  description: string;
}

export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
  ADMIN: {
    canScan: true,
    canEditFields: true,
    canGenerateReport: true,
    canDeleteInspection: true,
    canManageRules: true,
    canViewAuditLog: true,
    label: 'Controller / Admin',
    description: 'Full access: scan, override declarations, configure Gazette rules, delete records & audit trail.',
  },
  INSPECTOR: {
    canScan: true,
    canEditFields: true,
    canGenerateReport: true,
    canDeleteInspection: false,
    canManageRules: false,
    canViewAuditLog: false,
    label: 'Legal Metrology Officer',
    description: 'Field officer: scan packages, verify/edit declarations, issue Form LM-01 notices & export registry.',
  },
  VIEWER: {
    canScan: false,
    canEditFields: false,
    canGenerateReport: true,
    canDeleteInspection: false,
    canManageRules: false,
    canViewAuditLog: false,
    label: 'Audit Viewer (Read-Only)',
    description: 'Read-only oversight: inspect results, view Form LM-01 notices and export history CSV.',
  },
};

export function hasPermission(role: Role, perm: keyof Omit<RolePermissions, 'label' | 'description'>): boolean {
  return ROLE_PERMISSIONS[role][perm];
}
