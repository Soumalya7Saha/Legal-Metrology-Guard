import { cloneDefaultRules } from '@/rules';
import type { AuditEntry, Inspection, Role, Rule } from '@/types';

const KEYS = {
  inspections: 'lm_guard_inspections_v1',
  rules: 'lm_guard_rules_v1',
  audit: 'lm_guard_audit_v1',
  role: 'lm_guard_demo_role_v1',
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadStoredRole(): Role {
  if (!isBrowser()) return 'INSPECTOR';
  const raw = window.localStorage.getItem(KEYS.role);
  if (raw === 'ADMIN' || raw === 'INSPECTOR' || raw === 'VIEWER') return raw;
  return 'INSPECTOR';
}

export function saveStoredRole(role: Role): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.role, role);
}

export function loadStoredInspections(seed: Inspection[]): Inspection[] {
  if (!isBrowser()) return seed;
  try {
    const raw = window.localStorage.getItem(KEYS.inspections);
    if (!raw) {
      window.localStorage.setItem(KEYS.inspections, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Inspection[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : seed;
  } catch {
    return seed;
  }
}

export function saveStoredInspections(items: Inspection[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.inspections, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadStoredRules(): Rule[] {
  const defaults = cloneDefaultRules();
  if (!isBrowser()) return defaults;
  try {
    const raw = window.localStorage.getItem(KEYS.rules);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Rule[];
    if (!Array.isArray(parsed) || parsed.length === 0) return defaults;
    return parsed;
  } catch {
    return defaults;
  }
}

export function saveStoredRules(rules: Rule[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.rules, JSON.stringify(rules));
  } catch {
    // Ignore
  }
}

export function loadStoredAuditLogs(seed: AuditEntry[]): AuditEntry[] {
  if (!isBrowser()) return seed;
  try {
    const raw = window.localStorage.getItem(KEYS.audit);
    if (!raw) {
      window.localStorage.setItem(KEYS.audit, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as AuditEntry[];
    return Array.isArray(parsed) ? parsed : seed;
  } catch {
    return seed;
  }
}

export function saveStoredAuditLogs(entries: AuditEntry[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.audit, JSON.stringify(entries));
  } catch {
    // Ignore
  }
}
