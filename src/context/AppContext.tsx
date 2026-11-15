import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_AUDIT_LOGS, INITIAL_INSPECTIONS, buildMockBriefing } from '@/data/mockInspections';
import { DEMO_PRODUCTS } from '@/data/mockProducts';
import { hasPermission } from '@/lib/rbac';
import {
  loadStoredAuditLogs,
  loadStoredInspections,
  loadStoredRole,
  loadStoredRules,
  saveStoredAuditLogs,
  saveStoredInspections,
  saveStoredRole,
  saveStoredRules,
} from '@/lib/storage';
import { generateInspectionNumber } from '@/lib/utils';
import { cloneDefaultRules } from '@/rules';
import { ComplianceEngine } from '@/services/compliance/ComplianceEngine';
import type {
  ApiResponse,
  AuditAction,
  AuditEntry,
  Inspection,
  Role,
  Rule,
} from '@/types';

interface AppContextValue {
  inspections: Inspection[];
  rules: Rule[];
  auditLogs: AuditEntry[];
  role: Role;
  storageMode: 'mongodb' | 'localStorage';
  isHydrating: boolean;
  setRole: (role: Role) => void;
  getInspectionById: (id: string) => Inspection | undefined;
  upsertInspection: (inspection: Inspection) => Promise<void>;
  deleteInspection: (id: string) => Promise<void>;
  loadDemoProduct: (demoId: string) => Inspection | null;
  updateRules: (nextRules: Rule[], changeDetails: string) => void;
  resetRulesToDefaults: () => void;
  logAudit: (action: AuditAction, target: string, details: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => loadStoredRole());
  const [rules, setRules] = useState<Rule[]>(() => loadStoredRules());
  const [inspections, setInspections] = useState<Inspection[]>(() =>
    loadStoredInspections(INITIAL_INSPECTIONS)
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() =>
    loadStoredAuditLogs(INITIAL_AUDIT_LOGS)
  );
  const [storageMode, setStorageMode] = useState<'mongodb' | 'localStorage'>('localStorage');
  const [isHydrating, setIsHydrating] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const res = await fetch('/api/inspections');
        if (!res.ok) return;
        const json = (await res.json()) as ApiResponse<Inspection[] | null>;
        if (!active) return;

        if (json.meta?.storageMode === 'mongodb') {
          setStorageMode('mongodb');
          if (Array.isArray(json.data) && json.data.length > 0) {
            setInspections(json.data);
            saveStoredInspections(json.data);
          }
        } else {
          setStorageMode('localStorage');
        }
      } catch {
        if (active) setStorageMode('localStorage');
      } finally {
        if (active) setIsHydrating(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const setRole = useCallback((nextRole: Role) => {
    setRoleState(nextRole);
    saveStoredRole(nextRole);
  }, []);

  const logAudit = useCallback(
    (action: AuditAction, target: string, details: string) => {
      const entry: AuditEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        actor: role,
        action,
        target,
        details,
      };
      setAuditLogs((prev) => {
        const next = [entry, ...prev].slice(0, 300);
        saveStoredAuditLogs(next);
        return next;
      });
    },
    [role]
  );

  const getInspectionById = useCallback(
    (id: string) => inspections.find((item) => item.id === id),
    [inspections]
  );

  const upsertInspection = useCallback(async (inspection: Inspection) => {
    setInspections((prev) => {
      const exists = prev.some((p) => p.id === inspection.id);
      const next = exists
        ? prev.map((p) => (p.id === inspection.id ? inspection : p))
        : [inspection, ...prev];
      saveStoredInspections(next);
      return next;
    });

    try {
      const res = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inspection),
      });
      if (res.ok) {
        const json = (await res.json()) as ApiResponse<Inspection>;
        if (json.meta?.storageMode === 'mongodb') {
          setStorageMode('mongodb');
        }
      }
    } catch {
      // localStorage already updated
    }
  }, []);

  const deleteInspection = useCallback(
    async (id: string) => {
      if (!hasPermission(role, 'canDeleteInspection')) return;
      const target = inspections.find((i) => i.id === id);

      setInspections((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveStoredInspections(next);
        return next;
      });

      logAudit(
        'DELETE',
        target?.inspectionNumber || id,
        `Removed inspection record for ${target?.productName || id}`
      );

      try {
        await fetch(`/api/inspections?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
      } catch {
        // Ignore network errors in offline mode
      }
    },
    [inspections, logAudit, role]
  );

  const loadDemoProduct = useCallback(
    (demoId: string): Inspection | null => {
      const demo = DEMO_PRODUCTS.find((p) => p.id === demoId);
      if (!demo) return null;

      const declarations = demo.declarations.map((f) => ({
        ...f,
        boundingBox: { ...f.boundingBox },
      }));
      const result = ComplianceEngine.evaluate(declarations, rules, demo.commodityType);
      const existing = inspections.find((i) => i.id === demo.id);
      const now = new Date().toISOString();

      const inspection: Inspection = {
        id: demo.id,
        inspectionNumber: existing?.inspectionNumber || generateInspectionNumber(),
        productName: demo.productName,
        commodityType: demo.commodityType,
        imageUrl: demo.imageUrl,
        declarations,
        result,
        aiSummary: buildMockBriefing(demo.productName, result),
        inspectorRole: role,
        isDemo: true,
        demoId: demo.id,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      void upsertInspection(inspection);
      logAudit(
        'SCAN',
        inspection.inspectionNumber,
        `Loaded Demo Scenario: ${demo.productName} — Score ${result.score} (${result.status})`
      );
      return inspection;
    },
    [inspections, logAudit, role, rules, upsertInspection]
  );

  const updateRules = useCallback(
    (nextRules: Rule[], changeDetails: string) => {
      if (!hasPermission(role, 'canManageRules')) return;
      setRules(nextRules);
      saveStoredRules(nextRules);
      logAudit('RULE_CHANGE', 'GAZETTE_RULES_CONFIG', changeDetails);
    },
    [logAudit, role]
  );

  const resetRulesToDefaults = useCallback(() => {
    if (!hasPermission(role, 'canManageRules')) return;
    const defaults = cloneDefaultRules();
    setRules(defaults);
    saveStoredRules(defaults);
    logAudit('RULE_CHANGE', 'GAZETTE_RULES_CONFIG', 'Reset all rules to Gazette 2011 / GSR 779(E) defaults');
  }, [logAudit, role]);

  return (
    <AppContext.Provider
      value={{
        inspections,
        rules,
        auditLogs,
        role,
        storageMode,
        isHydrating,
        setRole,
        getInspectionById,
        upsertInspection,
        deleteInspection,
        loadDemoProduct,
        updateRules,
        resetRulesToDefaults,
        logAudit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
