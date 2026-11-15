import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, FileText, Info, Save, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { OfficerBriefing } from '@/components/compliance/OfficerBriefing';
import { ScoreGauge } from '@/components/compliance/ScoreGauge';
import { ViolationCard } from '@/components/compliance/ViolationCard';
import { BoundingBoxOverlay } from '@/components/extraction/BoundingBoxOverlay';
import {
  DeclarationForm,
  type DeclarationFocusRequest,
} from '@/components/extraction/DeclarationForm';
import { Button } from '@/components/ui/Button';
import { useAppContext } from '@/context/AppContext';
import { buildMockBriefing } from '@/data/mockInspections';
import { hasPermission } from '@/lib/rbac';
import { formatIndianDateTime } from '@/lib/utils';
import { getAIService } from '@/services/ai';
import { ComplianceEngine } from '@/services/compliance/ComplianceEngine';
import type {
  DeclarationKey,
  ExtractedField,
  Inspection,
  OfficerBriefing as OfficerBriefingType,
} from '@/types';

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = (location.state ?? {}) as {
    ocrNote?: string;
    ocrSource?: string;
  };
  const {
    getInspectionById,
    rules,
    role,
    upsertInspection,
    logAudit,
  } = useAppContext();

  const existing = id ? getInspectionById(id) : undefined;
  const canEdit = hasPermission(role, 'canEditFields');

  const [draftDeclarations, setDraftDeclarations] = useState<ExtractedField[]>(
    existing?.declarations || []
  );
  const [briefing, setBriefing] = useState<OfficerBriefingType | null>(
    existing?.aiSummary ?? null
  );
  const [isRefreshingAi, setIsRefreshingAi] = useState(false);
  const [activeKey, setActiveKey] = useState<DeclarationKey | null>(null);
  const [hoveredKey, setHoveredKey] = useState<DeclarationKey | null>(null);
  const [focusRequest, setFocusRequest] = useState<DeclarationFocusRequest | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    if (existing) {
      setDraftDeclarations(existing.declarations);
      setBriefing(existing.aiSummary);
      setActiveKey(null);
      setHoveredKey(null);
      setFocusRequest(null);
    }
  }, [existing?.id]);

  const handleFocusDeclaration = useCallback((key: DeclarationKey) => {
    setActiveKey(key);
    setFocusRequest((prev) => ({ key, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  // Evaluate live deterministically against current draft & active rules
  const liveResult = useMemo(() => {
    if (!existing) return null;
    return ComplianceEngine.evaluate(
      draftDeclarations,
      rules,
      existing.commodityType
    );
  }, [draftDeclarations, existing, rules]);

  const refreshBriefing = useCallback(
    async (
      targetInspection: Inspection,
      declarations: ExtractedField[],
      result: NonNullable<typeof liveResult>
    ) => {
      setIsRefreshingAi(true);
      try {
        const nextNameField = declarations.find((f) => f.key === 'productName')?.value;
        const nextProductName =
          typeof nextNameField === 'string' && nextNameField.trim()
            ? nextNameField.trim()
            : targetInspection.productName;

        const aiService = getAIService(false);
        const nextBriefing = await aiService.summarize({
          productName: nextProductName,
          result,
          declarations,
        });
        setBriefing(nextBriefing);

        const updatedInspection: Inspection = {
          ...targetInspection,
          productName: nextProductName,
          declarations,
          result,
          aiSummary: nextBriefing,
          updatedAt: new Date().toISOString(),
        };
        await upsertInspection(updatedInspection);
      } finally {
        setIsRefreshingAi(false);
      }
    },
    [upsertInspection]
  );

  if (!existing || !liveResult) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-8 text-center space-y-3">
        <h1 className="text-lg font-semibold text-[#0B2545]">Inspection Record Not Found</h1>
        <p className="text-xs text-[#64748B]">
          The requested inspection ID could not be located in the registry.
        </p>
        <Link to="/history" className="inline-block text-xs font-medium text-[#0066CC] hover:underline">
          Return to Inspection Registry
        </Link>
      </div>
    );
  }

  const activeBriefing =
    briefing ?? buildMockBriefing(existing.productName, liveResult);

  const handleFieldChange = (
    key: DeclarationKey,
    value: string | boolean | number | null
  ) => {
    if (!canEdit) return;

    const updated = draftDeclarations.map((field) =>
      field.key === key
        ? { ...field, value, source: 'manual' as const, confidence: 1 }
        : field
    );
    setDraftDeclarations(updated);

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      const nextResult = ComplianceEngine.evaluate(
        updated,
        rules,
        existing.commodityType
      );
      const nextNameField = updated.find((f) => f.key === 'productName')?.value;
      const nextProductName =
        typeof nextNameField === 'string' && nextNameField.trim()
          ? nextNameField.trim()
          : existing.productName;

      const immediateBriefing = buildMockBriefing(nextProductName, nextResult);
      setBriefing(immediateBriefing);

      const nextInspection: Inspection = {
        ...existing,
        productName: nextProductName,
        declarations: updated,
        result: nextResult,
        aiSummary: immediateBriefing,
        updatedAt: new Date().toISOString(),
      };

      void upsertInspection(nextInspection);
      logAudit(
        'FIELD_EDIT',
        existing.inspectionNumber,
        `Modified "${key}" -> "${String(value ?? '')}" (Live score: ${nextResult.score})`
      );

      // Refresh AI explanation via server endpoint in background
      void refreshBriefing(nextInspection, updated, nextResult);
    }, 350);
  };

  const handleSaveManual = async () => {
    const nextNameField = draftDeclarations.find((f) => f.key === 'productName')?.value;
    const nextProductName =
      typeof nextNameField === 'string' && nextNameField.trim()
        ? nextNameField.trim()
        : existing.productName;

    const nextInspection: Inspection = {
      ...existing,
      productName: nextProductName,
      declarations: draftDeclarations,
      result: liveResult,
      aiSummary: activeBriefing,
      updatedAt: new Date().toISOString(),
    };
    await upsertInspection(nextInspection);
    setSavedFeedback('Inspection record saved');
    window.setTimeout(() => setSavedFeedback(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#0B2545]">
              {existing.inspectionNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{existing.commodityType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Updated {formatIndianDateTime(existing.updatedAt)}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B2545] mt-1">
            {existing.productName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {savedFeedback && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {savedFeedback}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={!canEdit}
            onClick={handleSaveManual}
          >
            <Save className="w-4 h-4" />
            <span>Save Inspection</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/report/${existing.id}`)}
          >
            <FileText className="w-4 h-4" />
            <span>Generate Notice (Form LM-01)</span>
          </Button>
        </div>
      </div>

      {routeState.ocrNote && (
        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#0066CC]" />
          <span>{routeState.ocrNote}</span>
        </div>
      )}

      {/* Main Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Bounding Box Image + Deterministic Score Gauge */}
        <div className="xl:col-span-5 space-y-5">
          <BoundingBoxOverlay
            imageUrl={existing.imageUrl}
            productName={existing.productName}
            fields={draftDeclarations}
            activeKey={activeKey}
            hoveredKey={hoveredKey}
            onSelectKey={setActiveKey}
            onHoverKey={setHoveredKey}
            onFocusDeclaration={handleFocusDeclaration}
          />

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <div className="text-center mb-3">
              <h2 className="text-sm font-semibold text-[#0B2545]">
                Deterministic Compliance Score
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Computed strictly by LM(PC) Rules 2011 Engine
              </p>
            </div>
            <ScoreGauge score={liveResult.score} status={liveResult.status} />

            <div className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-center text-xs">
              <div>
                <div className="font-mono text-lg font-bold text-[#15803D] tabular-nums">
                  {liveResult.passedRules.length}
                </div>
                <div className="text-[#64748B]">Rules Passed</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#B91C1C] tabular-nums">
                  {liveResult.violations.length}
                </div>
                <div className="text-[#64748B]">Violations Found</div>
              </div>
            </div>
          </div>

          <OfficerBriefing
            briefing={activeBriefing}
            isRefreshing={isRefreshingAi}
            onRefresh={() => void refreshBriefing(existing, draftDeclarations, liveResult)}
          />
        </div>

        {/* Right: Violations + Live Editable Declarations */}
        <div className="xl:col-span-7 space-y-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0B2545]">
                Statutory Findings ({liveResult.violations.length})
              </h2>
              <span className="text-xs text-[#64748B]">
                Editing fields below updates score in real time
              </span>
            </div>

            {liveResult.violations.length === 0 ? (
              <div className="bg-white border border-emerald-200 rounded-lg p-5 flex items-start gap-3 text-xs text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm">No Statutory Violations Detected</div>
                  <p className="mt-1 text-emerald-800">
                    All {liveResult.passedRules.length} active Legal Metrology (Packaged Commodities) Rules, 2011 checks passed.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {liveResult.violations.map((v) => (
                  <ViolationCard key={v.ruleId} violation={v} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0B2545]">
                Extracted Label Declarations
              </h2>
              {!canEdit && (
                <span className="text-xs text-[#B45309]">Read-only (Viewer role)</span>
              )}
            </div>

            <DeclarationForm
              fields={draftDeclarations}
              activeKey={activeKey}
              hoveredKey={hoveredKey}
              focusRequest={focusRequest}
              onFocusKey={setActiveKey}
              onHoverKey={setHoveredKey}
              onFieldChange={handleFieldChange}
              readOnly={!canEdit}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
