import { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, VideoOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CameraCaptureProps {
  onCaptured: (dataUri: string, mimeType: string) => void;
  disabled?: boolean;
}

export function CameraCapture({ onCaptured, disabled = false }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const startCamera = async () => {
    setError(null);
    setPreviewUri(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Live camera capture is not supported in this browser or context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setError('Camera access was denied or no camera device is available.');
      stopStream();
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUri = canvas.toDataURL('image/jpeg', 0.92);
    setPreviewUri(dataUri);
    stopStream();
    onCaptured(dataUri, 'image/jpeg');
  };

  return (
    <div className="space-y-3">
      {!cameraActive && !previewUri && (
        <div className="border border-[#E2E8F0] rounded-lg p-6 bg-[#F8FAFC] text-center">
          <Camera className="w-9 h-9 text-[#0B2545] mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-[#0B2545]">Live Package Camera Capture</p>
          <p className="text-xs text-[#64748B] mt-1 mb-4">
            Align the Principal Display Panel and MRP/Manufacturer block inside the frame guide.
          </p>
          <Button variant="outline" onClick={startCamera} disabled={disabled}>
            <Camera className="w-4 h-4" />
            <span>Enable Camera</span>
          </Button>
        </div>
      )}

      {cameraActive && (
        <div className="relative rounded-lg overflow-hidden border border-[#CBD5E1] bg-slate-900">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full max-h-[340px] object-contain mx-auto"
          />
          {/* Framing guide overlay */}
          <div className="pointer-events-none absolute inset-5 border-2 border-dashed border-amber-300/90 rounded-md flex items-end justify-center pb-2">
            <span className="bg-slate-900/80 text-white text-[11px] px-2 py-0.5 rounded">
              Align label declarations inside frame
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 p-3 bg-white border-t border-[#E2E8F0]">
            <Button variant="ghost" size="sm" onClick={stopStream}>
              <VideoOff className="w-4 h-4" />
              <span>Stop Camera</span>
            </Button>
            <Button variant="primary" size="sm" onClick={captureFrame}>
              <Camera className="w-4 h-4" />
              <span>Capture Frame</span>
            </Button>
          </div>
        </div>
      )}

      {previewUri && (
        <div className="rounded-lg border border-[#E2E8F0] overflow-hidden bg-white">
          <img
            src={previewUri}
            alt="Captured package label frame"
            className="w-full max-h-[280px] object-contain bg-slate-50"
          />
          <div className="flex items-center justify-between p-3 border-t border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Frame captured (JPEG)</span>
            <Button variant="outline" size="sm" onClick={startCamera} disabled={disabled}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake</span>
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
