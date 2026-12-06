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
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="member-photo-input" className="block text-sm font-semibold text-[#24243A]">
          Member Photograph <span className="text-rose-500">*</span>
        </label>
        <span className="text-xs font-medium text-[#6E7087]">JPG, PNG, WEBP • Max 15 MB</span>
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
          className={`neu-inset group flex cursor-pointer flex-col items-center justify-center rounded-[20px] px-6 py-9 text-center transition-all duration-200 ${
            isDragging
              ? 'ring-2 ring-[#6655C8] ring-offset-2 ring-offset-[#ECEEF5]'
              : 'hover:ring-1 hover:ring-[#6655C8]/30'
          }`}
        >
          <div className="neu-raised-sm mb-3.5 flex h-13 w-13 items-center justify-center rounded-2xl text-[#6655C8] transition-transform duration-200 group-hover:scale-105">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-[#24243A]">Drag and drop photograph here</p>
          <p className="mt-1 text-xs text-[#6E7087]">
            JPG, JPEG, PNG, or WEBP up to 15 MB
          </p>
          <span className="neu-btn-neutral mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#44358F]">
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Browse Files
          </span>
        </div>
      ) : (
        <div className="neu-inset space-y-3.5 rounded-[20px] p-4">
          <div className="flex items-center gap-3.5">
            <div className="neu-raised-sm h-20 w-20 shrink-0 overflow-hidden rounded-2xl p-1">
              <img
                src={photoPreviewUrl}
                alt="Selected member preview"
                className="h-full w-full rounded-xl object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#24243A]">
                {photoFile?.name ?? 'Selected photograph'}
              </p>
              {photoFile && (
                <p className="mt-0.5 text-xs font-medium text-[#6E7087]">
                  {photoFile.size / (1024 * 1024) >= 1
                    ? `${(photoFile.size / (1024 * 1024)).toFixed(2)} MB`
                    : `${Math.max(1, Math.round(photoFile.size / 1024))} KB`}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="neu-btn-neutral inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#44358F]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="neu-btn-neutral inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#24243A]">
                <input
                  type="checkbox"
                  checked={removeBgEnabled}
                  onChange={(e) => onRemoveBgChange(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#6655C8]"
                />
                Remove background automatically
              </label>
              {isRemovingBg && (
                <span className="text-[11px] font-semibold text-[#6655C8]">
                  Removing background...
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#24243A]">Photo Framing</span>
                <span className="neu-raised-sm rounded-full px-2 py-0.5 text-[10px] font-bold text-[#6655C8]">
                  Auto
                </span>
              </div>
              <button
                type="button"
                onClick={() => onFramingChange(autoFraming)}
                className="text-xs font-semibold text-[#6655C8] underline-offset-2 hover:text-[#44358F] hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1.5">
                <span className="block text-[11px] font-medium text-[#6E7087]">Horizontal</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={framing.offsetX}
                  onChange={(e) =>
                    onFramingChange({ ...framing, offsetX: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#6655C8]"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-[11px] font-medium text-[#6E7087]">Vertical</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={framing.offsetY}
                  onChange={(e) =>
                    onFramingChange({ ...framing, offsetY: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#6655C8]"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-[11px] font-medium text-[#6E7087]">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={2}
                  step={0.05}
                  value={framing.zoom}
                  onChange={(e) =>
                    onFramingChange({ ...framing, zoom: parseFloat(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-[#6655C8]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {bgRemovalNotice && (
        <p role="status" className="neu-inset-sm rounded-xl px-3.5 py-2.5 text-xs font-medium text-amber-800">
          {bgRemovalNotice}
        </p>
      )}

      {uploadError && (
        <p role="alert" className="neu-inset-sm rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600">
          {uploadError}
        </p>
      )}
    </div>
  );
}
