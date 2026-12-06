import { Sparkles } from 'lucide-react';
import type { PhotoFraming } from '../types/poster';
import { MAX_MEMBER_NAME_LENGTH } from '../utils/validation';
import { ImageUploader } from './ImageUploader';

interface MemberFormProps {
  memberName: string;
  nameError: string | null;
  photoPreviewUrl: string | null;
  photoFile: File | null;
  uploadError: string | null;
  framing: PhotoFraming;
  autoFraming: PhotoFraming;
  hasPhoto: boolean;
  removeBgEnabled: boolean;
  isRemovingBg: boolean;
  bgRemovalNotice: string | null;
  isRendering: boolean;
  onNameChange: (value: string) => void;
  onFileSelect: (file: File) => Promise<void>;
  onRemovePhoto: () => void;
  onFramingChange: (next: PhotoFraming) => void;
  onRemoveBgChange: (enabled: boolean) => void;
  onGenerate: () => Promise<boolean>;
}

export function MemberForm({
  memberName,
  nameError,
  photoPreviewUrl,
  photoFile,
  uploadError,
  framing,
  autoFraming,
  hasPhoto,
  removeBgEnabled,
  isRemovingBg,
  bgRemovalNotice,
  isRendering,
  onNameChange,
  onFileSelect,
  onRemovePhoto,
  onFramingChange,
  onRemoveBgChange,
  onGenerate,
}: MemberFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onGenerate();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-5 border-b border-slate-100 pb-4">
        <h1 className="text-lg font-bold tracking-tight text-[#0B1E36]">Create Birthday Poster</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter the member’s name and upload a photograph to render the 1080 × 1350 poster.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="member-name-input" className="block text-sm font-semibold text-slate-800">
            Member Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="member-name-input"
            type="text"
            value={memberName}
            onChange={(e) => onNameChange(e.target.value)}
            maxLength={MAX_MEMBER_NAME_LENGTH}
            placeholder="e.g. Maria Joseph"
            autoComplete="off"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? 'member-name-error' : undefined}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors ${
              nameError
                ? 'border-rose-400 focus:border-rose-600'
                : 'border-slate-300 hover:border-slate-400 focus:border-[#0B1E36]'
            }`}
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Supports multi-word and Malayalam / Unicode names</span>
            <span>{memberName.trim().length}/{MAX_MEMBER_NAME_LENGTH}</span>
          </div>
          {!nameError && hasPhoto && !memberName.trim() && (
            <p
              role="status"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
            >
              Photograph uploaded — enter the member’s name above to render the poster.
            </p>
          )}
          {nameError && (
            <p
              id="member-name-error"
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {nameError}
            </p>
          )}
        </div>

        <ImageUploader
          photoPreviewUrl={photoPreviewUrl}
          photoFile={photoFile}
          uploadError={uploadError}
          framing={framing}
          autoFraming={autoFraming}
          removeBgEnabled={removeBgEnabled}
          isRemovingBg={isRemovingBg}
          bgRemovalNotice={bgRemovalNotice}
          onFileSelect={onFileSelect}
          onRemovePhoto={onRemovePhoto}
          onFramingChange={onFramingChange}
          onRemoveBgChange={onRemoveBgChange}
        />

        <button
          type="submit"
          disabled={isRendering}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1E36] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#143359] active:bg-[#081628] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
          {isRendering ? 'Generating Poster...' : 'Generate Poster'}
        </button>
      </div>
    </form>
  );
}
