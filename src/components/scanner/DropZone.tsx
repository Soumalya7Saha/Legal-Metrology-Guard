import React, { useRef, useState } from 'react';
import { FileWarning, UploadCloud } from 'lucide-react';
import { validateImageFile } from '@/lib/validateImage';
import { cn } from '@/lib/utils';

interface DropZoneProps {
  onImageSelected: (dataUri: string, mimeType: string, fileName: string) => void;
  disabled?: boolean;
}

export function DropZone({ onImageSelected, disabled = false }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const check = validateImageFile(file);
    if (!check.valid) {
      setError(check.error || 'Invalid file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageSelected(reader.result, file.type, file.name);
      } else {
        setError('Could not read selected image.');
      }
    };
    reader.onerror = () => {
      setError('Failed to read image file from disk.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload product label image via click or drag and drop"
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) {
            handleFile(e.dataTransfer.files?.[0]);
          }
        }}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC]',
          dragging
            ? 'border-[#0066CC] bg-[#EFF6FF]'
            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0B2545] hover:bg-white',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <UploadCloud className="w-10 h-10 text-[#0B2545] mx-auto mb-3" />
        <p className="text-sm font-semibold text-[#0B2545]">
          Drop package label photograph here, or click to browse
        </p>
        <p className="text-xs text-[#64748B] mt-1">
          Supports JPG, PNG, WEBP up to 12 MB · Clear Principal Display Panel & statutory block
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
