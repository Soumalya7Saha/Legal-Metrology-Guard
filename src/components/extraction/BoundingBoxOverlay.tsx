import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Crosshair, Eye, EyeOff, Focus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BoundingBox, DeclarationKey, ExtractedField } from '@/types';

type OverlayFilterMode = 'all' | 'low' | 'off';

interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface BoundingBoxOverlayProps {
  imageUrl: string;
  productName: string;
  fields: ExtractedField[];
  activeKey: DeclarationKey | null;
  hoveredKey?: DeclarationKey | null;
  onSelectKey: (key: DeclarationKey | null) => void;
  onHoverKey?: (key: DeclarationKey | null) => void;
  onFocusDeclaration?: (key: DeclarationKey) => void;
  title?: string;
  emptyMessage?: string;
}

function isLowConfidence(field: ExtractedField): boolean {
  return field.confidence < 0.6 && field.source === 'ocr';
}

function hasValidBox(box: BoundingBox | undefined): box is BoundingBox {
  return Boolean(box && Number.isFinite(box.x) && Number.isFinite(box.y) && box.w > 0 && box.h > 0);
}

function toPixelRect(box: BoundingBox, canvasW: number, canvasH: number): PixelRect {
  const xPct = Math.max(0, Math.min(100, box.x));
  const yPct = Math.max(0, Math.min(100, box.y));
  const wPct = Math.max(0.5, Math.min(100 - xPct, box.w));
  const hPct = Math.max(0.5, Math.min(100 - yPct, box.h));

  const x = (xPct / 100) * canvasW;
  const y = (yPct / 100) * canvasH;
  const w = Math.max(6, (wPct / 100) * canvasW);
  const h = Math.max(6, (hPct / 100) * canvasH);

  return {
    x: Math.min(x, Math.max(0, canvasW - w)),
    y: Math.min(y, Math.max(0, canvasH - h)),
    w: Math.min(w, canvasW),
    h: Math.min(h, canvasH),
  };
}

function drawBoxCallout(
  ctx: CanvasRenderingContext2D,
  text: string,
  rect: PixelRect,
  canvasW: number,
  canvasH: number,
  bgColor: string
) {
  ctx.save();
  ctx.font = '600 11px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 7;
  const badgeH = 20;
  const badgeW = Math.min(canvasW - 8, Math.ceil(metrics.width) + padX * 2);

  let bx = rect.x;
  if (bx + badgeW > canvasW - 4) {
    bx = Math.max(4, canvasW - badgeW - 4);
  }
  bx = Math.max(4, bx);

  // Place above the bounding box when room exists; flip below otherwise
  let by = rect.y - badgeH - 5;
  if (by < 4) {
    by = rect.y + rect.h + 5;
  }
  if (by + badgeH > canvasH - 4) {
    by = Math.max(4, rect.y + 4);
  }

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(bx, by, badgeW, badgeH, 4);
  } else {
    ctx.rect(bx, by, badgeW, badgeH);
  }
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + padX, by + badgeH / 2, badgeW - padX * 2);
  ctx.restore();
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  rect: PixelRect,
  color: string
) {
  const len = Math.max(4, Math.min(10, rect.w * 0.25, rect.h * 0.25));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'square';
  ctx.beginPath();
  // Top-left
  ctx.moveTo(rect.x, rect.y + len);
  ctx.lineTo(rect.x, rect.y);
  ctx.lineTo(rect.x + len, rect.y);
  // Top-right
  ctx.moveTo(rect.x + rect.w - len, rect.y);
  ctx.lineTo(rect.x + rect.w, rect.y);
  ctx.lineTo(rect.x + rect.w, rect.y + len);
  // Bottom-right
  ctx.moveTo(rect.x + rect.w, rect.y + rect.h - len);
  ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
  ctx.lineTo(rect.x + rect.w - len, rect.y + rect.h);
  // Bottom-left
  ctx.moveTo(rect.x + len, rect.y + rect.h);
  ctx.lineTo(rect.x, rect.y + rect.h);
  ctx.lineTo(rect.x, rect.y + rect.h - len);
  ctx.stroke();
  ctx.restore();
}

export function BoundingBoxOverlay({
  imageUrl,
  productName,
  fields,
  activeKey,
  hoveredKey = null,
  onSelectKey,
  onHoverKey,
  onFocusDeclaration,
  title = 'Label Inspection Frame & Bounding Regions',
  emptyMessage = 'Run scan to detect statutory declaration regions on this label.',
}: BoundingBoxOverlayProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [filterMode, setFilterMode] = useState<OverlayFilterMode>('all');
  const [localHoveredKey, setLocalHoveredKey] = useState<DeclarationKey | null>(null);
  const [canvasDims, setCanvasDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const effectiveHoveredKey = hoveredKey ?? localHoveredKey;

  const mappedFields = useMemo(
    () => fields.filter((field) => hasValidBox(field.boundingBox)),
    [fields]
  );

  const lowConfCount = useMemo(
    () => mappedFields.filter(isLowConfidence).length,
    [mappedFields]
  );

  const visibleFields = useMemo(() => {
    if (filterMode === 'off') return [];
    if (filterMode === 'low') {
      return mappedFields.filter(
        (f) => isLowConfidence(f) || f.key === activeKey || f.key === effectiveHoveredKey
      );
    }
    return mappedFields;
  }, [mappedFields, filterMode, activeKey, effectiveHoveredKey]);

  const drawCanvas = useCallback(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const rect = img.getBoundingClientRect();
    const cssW = rect.width;
    const cssH = rect.height;
    if (cssW <= 0 || cssH <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.max(1, Math.round(cssW * dpr));
    const targetH = Math.max(1, Math.round(cssH * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    setCanvasDims((prev) =>
      Math.abs(prev.w - cssW) < 0.5 && Math.abs(prev.h - cssH) < 0.5
        ? prev
        : { w: Math.round(cssW), h: Math.round(cssH) }
    );

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    if (visibleFields.length === 0) return;

    // 1. Draw base non-active, non-hovered boxes first
    for (const field of visibleFields) {
      if (field.key === activeKey || field.key === effectiveHoveredKey) continue;
      const boxRect = toPixelRect(field.boundingBox, cssW, cssH);
      const low = isLowConfidence(field);

      ctx.save();
      if (low) {
        ctx.fillStyle = 'rgba(254, 243, 199, 0.28)';
        ctx.strokeStyle = '#D97706';
        ctx.lineWidth = 1.75;
        ctx.setLineDash([5, 3]);
      } else {
        ctx.fillStyle = 'rgba(11, 37, 69, 0.03)';
        ctx.strokeStyle = 'rgba(11, 37, 69, 0.36)';
        ctx.lineWidth = 1;
      }
      ctx.fillRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
      ctx.strokeRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
      ctx.restore();
    }

    // 2. Draw hovered box (when distinct from activeKey)
    if (effectiveHoveredKey && effectiveHoveredKey !== activeKey) {
      const hoveredField = visibleFields.find((f) => f.key === effectiveHoveredKey);
      if (hoveredField) {
        const boxRect = toPixelRect(hoveredField.boundingBox, cssW, cssH);
        ctx.save();
        ctx.fillStyle = 'rgba(2, 132, 199, 0.14)';
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 2;
        ctx.fillRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
        ctx.strokeRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
        ctx.restore();
      }
    }

    // 3. Draw active/selected box
    if (activeKey) {
      const activeField = visibleFields.find((f) => f.key === activeKey);
      if (activeField) {
        const boxRect = toPixelRect(activeField.boundingBox, cssW, cssH);
        ctx.save();
        ctx.fillStyle = 'rgba(0, 102, 204, 0.16)';
        ctx.strokeStyle = '#0066CC';
        ctx.lineWidth = 2;
        ctx.fillRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
        ctx.strokeRect(boxRect.x, boxRect.y, boxRect.w, boxRect.h);
        ctx.restore();
        drawCornerBrackets(ctx, boxRect, '#0B2545');
      }
    }

    // 4. Draw callout label(s) last so they never get occluded by boxes
    const labelTargetKey =
      effectiveHoveredKey && effectiveHoveredKey !== activeKey
        ? effectiveHoveredKey
        : activeKey;

    if (labelTargetKey) {
      const targetField = visibleFields.find((f) => f.key === labelTargetKey);
      if (targetField) {
        const boxRect = toPixelRect(targetField.boundingBox, cssW, cssH);
        const confText =
          targetField.source === 'manual'
            ? 'Verified'
            : `${Math.round(targetField.confidence * 100)}%`;
        const isTargetActive = targetField.key === activeKey;
        drawBoxCallout(
          ctx,
          `${targetField.label} · ${confText}`,
          boxRect,
          cssW,
          cssH,
          isTargetActive ? '#0B2545' : '#0369A1'
        );
      }
    }
  }, [visibleFields, activeKey, effectiveHoveredKey]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const handleResize = () => {
      window.requestAnimationFrame(drawCanvas);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            window.requestAnimationFrame(drawCanvas);
          })
        : null;

    observer?.observe(img);
    window.addEventListener('resize', handleResize);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [drawCanvas]);

  const hitTestPoint = useCallback(
    (clientX: number, clientY: number): ExtractedField | null => {
      const canvas = canvasRef.current;
      if (!canvas || visibleFields.length === 0) return null;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const tolerance = 3;

      const hits: Array<{ field: ExtractedField; area: number }> = [];
      for (const field of visibleFields) {
        const boxRect = toPixelRect(field.boundingBox, rect.width, rect.height);
        if (
          px >= boxRect.x - tolerance &&
          px <= boxRect.x + boxRect.w + tolerance &&
          py >= boxRect.y - tolerance &&
          py <= boxRect.y + boxRect.h + tolerance
        ) {
          hits.push({ field, area: boxRect.w * boxRect.h });
        }
      }

      if (hits.length === 0) return null;
      // Prefer smallest-area region so nested declarations (e.g., PIN code inside address) remain clickable
      hits.sort((a, b) => a.area - b.area);
      return hits[0].field;
    },
    [visibleFields]
  );

  const handleCanvasMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const hit = hitTestPoint(e.clientX, e.clientY);
    const nextKey = hit?.key ?? null;
    if (nextKey !== localHoveredKey) {
      setLocalHoveredKey(nextKey);
      onHoverKey?.(nextKey);
    }
  };

  const handleCanvasMouseLeave = () => {
    if (localHoveredKey !== null) {
      setLocalHoveredKey(null);
      onHoverKey?.(null);
    }
  };

  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const hit = hitTestPoint(e.clientX, e.clientY);
    if (hit) {
      onSelectKey(hit.key);
      onFocusDeclaration?.(hit.key);
    } else {
      onSelectKey(null);
    }
  };

  const handleCanvasKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (visibleFields.length === 0) return;

    if (e.key === 'Escape') {
      onSelectKey(null);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      if (activeKey) {
        e.preventDefault();
        onFocusDeclaration?.(activeKey);
      }
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = activeKey ? visibleFields.findIndex((f) => f.key === activeKey) : -1;
      const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown';
      const nextIdx =
        idx === -1
          ? forward
            ? 0
            : visibleFields.length - 1
          : (idx + (forward ? 1 : -1) + visibleFields.length) % visibleFields.length;
      const nextField = visibleFields[nextIdx];
      if (nextField) {
        onSelectKey(nextField.key);
      }
    }
  };

  const inspectedField = useMemo(() => {
    const key = activeKey ?? effectiveHoveredKey;
    return key ? mappedFields.find((f) => f.key === key) ?? null : null;
  }, [activeKey, effectiveHoveredKey, mappedFields]);

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-3.5 h-3.5 text-[#0066CC] shrink-0" />
          <span className="text-xs font-semibold text-[#0B2545] truncate">
            {title}
          </span>
        </div>

        {mappedFields.length > 0 ? (
          <div className="inline-flex items-center rounded border border-[#CBD5E1] bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={cn(
                'px-2 py-0.5 rounded-sm font-medium transition-colors cursor-pointer tabular-nums',
                filterMode === 'all'
                  ? 'bg-[#0B2545] text-white'
                  : 'text-[#475569] hover:text-[#0B2545]'
              )}
            >
              All ({mappedFields.length})
            </button>
            {lowConfCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterMode('low')}
                className={cn(
                  'px-2 py-0.5 rounded-sm font-medium transition-colors cursor-pointer tabular-nums',
                  filterMode === 'low'
                    ? 'bg-[#D97706] text-white'
                    : 'text-[#B45309] hover:bg-amber-50'
                )}
              >
                Low Conf. ({lowConfCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilterMode(filterMode === 'off' ? 'all' : 'off')}
              aria-label={filterMode === 'off' ? 'Show bounding boxes' : 'Hide bounding boxes'}
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 rounded-sm font-medium transition-colors cursor-pointer',
                filterMode === 'off'
                  ? 'bg-[#475569] text-white'
                  : 'text-[#475569] hover:text-[#0B2545]'
              )}
            >
              {filterMode === 'off' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>{filterMode === 'off' ? 'Show' : 'Hide'}</span>
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-[#64748B]">Canvas Ready</span>
        )}
      </div>

      <div className="w-full bg-slate-100 flex items-center justify-center p-2 sm:p-3">
        <div className="relative inline-block max-w-full align-middle">
          <img
            ref={imgRef}
            src={imageUrl}
            alt={`Package label for ${productName}`}
            referrerPolicy="no-referrer"
            onLoad={drawCanvas}
            className="block max-w-full max-h-[540px] w-auto h-auto select-none rounded-sm"
          />
          <canvas
            ref={canvasRef}
            tabIndex={mappedFields.length > 0 ? 0 : -1}
            role="img"
            aria-label={`Interactive bounding box canvas for ${productName} with ${visibleFields.length} highlighted declarations. Use arrow keys to cycle and Enter to focus field.`}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={handleCanvasMouseLeave}
            onClick={handleCanvasClick}
            onKeyDown={handleCanvasKeyDown}
            className={cn(
              'absolute inset-0 w-full h-full touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC] rounded-sm',
              localHoveredKey ? 'cursor-pointer' : mappedFields.length > 0 ? 'cursor-crosshair' : 'cursor-default'
            )}
          />
        </div>
      </div>

      {/* Bottom Inspection Status Bar */}
      <div className="px-3.5 py-2 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        {inspectedField ? (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-[#0B2545] shrink-0">
                {inspectedField.label}:
              </span>
              <span className="font-mono text-[#334155] truncate">
                {inspectedField.value === null || inspectedField.value === ''
                  ? 'Not detected'
                  : typeof inspectedField.value === 'boolean'
                    ? inspectedField.value
                      ? 'Declared / Yes'
                      : 'Not Declared'
                    : String(inspectedField.value)}
              </span>
              <span
                className={cn(
                  'font-mono tabular-nums shrink-0 font-medium',
                  isLowConfidence(inspectedField) ? 'text-[#B45309]' : 'text-[#0066CC]'
                )}
              >
                ({inspectedField.source === 'manual'
                  ? 'Manual'
                  : `${Math.round(inspectedField.confidence * 100)}%`})
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onFocusDeclaration && (
                <button
                  type="button"
                  onClick={() => onFocusDeclaration(inspectedField.key)}
                  className="inline-flex items-center gap-1 font-medium text-[#0066CC] hover:underline cursor-pointer"
                >
                  <Focus className="w-3 h-3" />
                  <span>Focus Input</span>
                </button>
              )}
              {activeKey && (
                <button
                  type="button"
                  onClick={() => onSelectKey(null)}
                  className="inline-flex items-center gap-0.5 text-[#64748B] hover:text-[#0B2545] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <span className="text-[#64748B]">
              {mappedFields.length > 0
                ? 'Click a box on the label to focus & edit that declaration. Amber dashed = <60% confidence.'
                : emptyMessage}
            </span>
            {canvasDims.w > 0 && (
              <span className="font-mono text-[#94A3B8] tabular-nums shrink-0">
                {canvasDims.w}×{canvasDims.h}px
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

