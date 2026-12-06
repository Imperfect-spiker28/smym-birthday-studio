import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import type { PhotoFraming } from '../types/poster';

interface ImageUploaderProps {
  photoPreviewUrl: string | null;
  photoFile: File | null;
  uploadError: string | null;
  framing: PhotoFraming;
  autoFraming: PhotoFraming;
  removeBgEnabled: boolean;
  isRemovingBg: boolean;
  bgRemovalNotice: string | null;
  onFileSelect: (file: File) => Promise<void>;
  onRemovePhoto: () => void;
  onFramingChange: (next: PhotoFraming) => void;
  onRemoveBgChange: (enabled: boolean) => void;
}

export function ImageUploader({
  photoPreviewUrl,
  photoFile,
  uploadError,
  framing,
  autoFraming,
  removeBgEnabled,
  isRemovingBg,
  bgRemovalNotice,
  onFileSelect,
  onRemovePhoto,
  onFramingChange,
  onRemoveBgChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void onFileSelect(file);
    }
    // Reset input value so selecting the same file again triggers onChange
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void onFileSelect(file);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label htmlFor="member-photo-input" className="block text-sm font-semibold text-slate-800">
          Member Photograph <span className="text-rose-600">*</span>
        </label>
        <span className="text-xs text-slate-500">JPG, JPEG, PNG, WEBP</span>
      </div>

      <input
        ref={inputRef}
        id="member-photo-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="sr-only"
      />

      {!photoPreviewUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
            isDragging
              ? 'border-[#0B1E36] bg-slate-100'
              : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-100/70 active:bg-slate-200/60'
          }`}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0B1E36] shadow-xs ring-1 ring-slate-200 transition-transform group-hover:scale-105">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Drag and drop photograph here
          </p>
          <p className="mt-1 text-xs text-slate-500">
            or click to browse files from your device (max 15 MB)
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1E36] shadow-xs ring-1 ring-slate-300 transition-colors group-hover:bg-slate-50">
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Browse Files
          </span>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center gap-3.5">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <img
                src={photoPreviewUrl}
                alt="Selected member preview"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {photoFile?.name ?? 'Selected photograph'}
              </p>
              {photoFile && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {(photoFile.size / (1024 * 1024) >= 1
                    ? `${(photoFile.size / (1024 * 1024)).toFixed(2)} MB`
                    : `${Math.max(1, Math.round(photoFile.size / 1024))} KB`)}
                </p>
              )}

              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0B1E36] active:bg-slate-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 active:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-3">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={removeBgEnabled}
                  onChange={(e) => onRemoveBgChange(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B1E36]"
                />
                Remove background automatically
              </label>
              {isRemovingBg && (
                <span className="text-[11px] font-medium text-amber-700">
                  Removing background...
                </span>
              )}
            </div>

            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700">Photo Framing</span>
                <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  Auto
                </span>
              </div>
              <button
                type="button"
                onClick={() => onFramingChange(autoFraming)}
                className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-[#0B1E36] hover:underline"
              >
                Reset
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-600">Horizontal</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={framing.offsetX}
                  onChange={(e) =>
                    onFramingChange({ ...framing, offsetX: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#0B1E36]"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-600">Vertical</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={framing.offsetY}
                  onChange={(e) =>
                    onFramingChange({ ...framing, offsetY: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#0B1E36]"
                />
              </label>
              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-600">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={2}
                  step={0.05}
                  value={framing.zoom}
                  onChange={(e) =>
                    onFramingChange({ ...framing, zoom: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#0B1E36]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {bgRemovalNotice && (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {bgRemovalNotice}
        </p>
      )}

      {uploadError && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {uploadError}
        </p>
      )}
    </div>
  );
}
