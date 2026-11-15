import { useState } from 'react';
import { Camera, ShieldAlert, Sparkles, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BoundingBoxOverlay } from '@/components/extraction/BoundingBoxOverlay';
import { CameraCapture } from '@/components/scanner/CameraCapture';
import { DropZone } from '@/components/scanner/DropZone';
import { ScanPipelineVisualizer } from '@/components/scanner/ScanPipelineVisualizer';
import { Button } from '@/components/ui/Button';
import { useAppContext } from '@/context/AppContext';
import { hasPermission } from '@/lib/rbac';
import { generateInspectionNumber } from '@/lib/utils';
import { ComplianceEngine } from '@/services/compliance/ComplianceEngine';
import { getAIService } from '@/services/ai';
import { getOCRService } from '@/services/ocr';
import type {
  CommodityCategory,
  DeclarationKey,
  ExtractedField,
  Inspection,
} from '@/types';

const CATEGORIES: CommodityCategory[] = ['FOOD', 'COSMETIC', 'HOUSEHOLD', 'SUPPLEMENT', 'OTHER'];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function ScanPage() {
  const { role, rules, upsertInspection, logAudit } = useAppContext();
  const navigate = useNavigate();
  const canScan = hasPermission(role, 'canScan');

  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const [commodityType, setCommodityType] = useState<CommodityCategory>('FOOD');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileLabel, setFileLabel] = useState<string>('');
  const [pipelineStage, setPipelineStage] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [extractedFields, setExtractedFields] = useState<ExtractedField[]>([]);
  const [previewActiveKey, setPreviewActiveKey] = useState<DeclarationKey | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runInspectionPipeline = async () => {
    if (!canScan || !imageUri) return;
    setIsRunning(true);
    setErrorMsg(null);
    setStatusNote(null);

    try {
      setPipelineStage(1);
      await sleep(220);
      setPipelineStage(2);
      await sleep(220);

      setPipelineStage(3);
      const ocrService = getOCRService(false);
      const ocrOutput = await ocrService.extract({
        imageBase64: imageUri,
        mimeType,
      });
      setExtractedFields(ocrOutput.fields);
      if (ocrOutput.note) {
        setStatusNote(ocrOutput.note);
      }

      setPipelineStage(4);
      await sleep(200);

      setPipelineStage(5);
      const result = ComplianceEngine.evaluate(ocrOutput.fields, rules, commodityType);
      await sleep(200);

      setPipelineStage(6);
      const titleField = ocrOutput.fields.find((f) => f.key === 'productName')?.value;
      const productName =
        (typeof titleField === 'string' && titleField.trim()) ||
        fileLabel.replace(/\.[^.]+$/, '') ||
        'Inspected Packaged Commodity';

      setPipelineStage(7);
      const aiService = getAIService(false);
      const aiSummary = await aiService.summarize({
        productName,
        result,
        declarations: ocrOutput.fields,
      });

      const now = new Date().toISOString();
      const inspection: Inspection = {
        id: `insp-${Date.now()}`,
        inspectionNumber: generateInspectionNumber(),
        productName,
        commodityType,
        imageUrl: imageUri,
        declarations: ocrOutput.fields,
        result,
        aiSummary,
        inspectorRole: role,
        createdAt: now,
        updatedAt: now,
      };

      await upsertInspection(inspection);
      logAudit(
        'SCAN',
        inspection.inspectionNumber,
        `Completed package scan (${ocrOutput.source}) for ${productName} — Score ${result.score} (${result.status})`
      );

      setPipelineStage(8);
      await sleep(250);
      navigate(`/results/${inspection.id}`, {
        state: {
          ocrNote: ocrOutput.note,
          ocrSource: ocrOutput.source,
        },
      });
    } catch {
      setErrorMsg('Unexpected error during scan pipeline. Please try again or use a Demo Scenario.');
      setPipelineStage(0);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B2545]">
          Package Label Scanner
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Upload a package photograph or capture live via camera. Vision OCR extracts text; the deterministic rules engine evaluates LM(PC) Rules, 2011.
        </p>
      </div>

      {!canScan && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Current Demo Role (<strong>{role}</strong>) is read-only. Switch to <strong>INSPECTOR</strong> or <strong>ADMIN</strong> in the sidebar to run package scans.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F4F7FB] p-1">
                <button
                  type="button"
                  onClick={() => setMode('upload')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'upload' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>File Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('camera')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'camera' ? 'bg-white text-[#0B2545] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Live Camera</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="commodity-cat" className="text-xs font-medium text-[#475569]">
                  Category:
                </label>
                <select
                  id="commodity-cat"
                  value={commodityType}
                  disabled={!canScan || isRunning}
                  onChange={(e) => setCommodityType(e.target.value as CommodityCategory)}
                  className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0B2545]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mode === 'upload' ? (
              <DropZone
                disabled={!canScan || isRunning}
                onImageSelected={(uri, mime, name) => {
                  setImageUri(uri);
                  setMimeType(mime);
                  setFileLabel(name);
                  setExtractedFields([]);
                  setPreviewActiveKey(null);
                  setErrorMsg(null);
                }}
              />
            ) : (
              <CameraCapture
                disabled={!canScan || isRunning}
                onCaptured={(uri, mime) => {
                  setImageUri(uri);
                  setMimeType(mime);
                  setFileLabel('camera-capture.jpg');
                  setExtractedFields([]);
                  setPreviewActiveKey(null);
                  setErrorMsg(null);
                }}
              />
            )}

            {imageUri && (mode === 'upload' || extractedFields.length > 0) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-medium text-[#0B2545] truncate">
                    {fileLabel || 'Selected package label'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUri(null);
                      setExtractedFields([]);
                      setPreviewActiveKey(null);
                    }}
                    disabled={isRunning}
                    className="text-[#64748B] hover:text-[#B91C1C] cursor-pointer disabled:opacity-50"
                  >
                    Clear Image
                  </button>
                </div>
                <BoundingBoxOverlay
                  imageUrl={imageUri}
                  productName={fileLabel || 'Uploaded package label'}
                  fields={extractedFields}
                  activeKey={previewActiveKey}
                  onSelectKey={setPreviewActiveKey}
                  title="Scan Preview & Canvas Bounding Regions"
                  emptyMessage="Click 'Run Statutory Scan' to extract declarations and map bounding boxes."
                />
              </div>
            )}

            {statusNote && (
              <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                {statusNote}
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {errorMsg}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                size="lg"
                disabled={!canScan || !imageUri || isRunning}
                onClick={runInspectionPipeline}
              >
                <Sparkles className="w-4 h-4" />
                <span>{isRunning ? 'Evaluating Label...' : 'Run Statutory Scan'}</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ScanPipelineVisualizer currentStage={pipelineStage} />
        </div>
      </div>
    </div>
  );
}
