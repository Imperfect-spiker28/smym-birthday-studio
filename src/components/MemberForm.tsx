import { Sparkles, Wand2 } from 'lucide-react';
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
      className="neu-raised rounded-[24px] p-5 sm:p-7"
    >
      <div className="mb-6 flex items-start gap-3.5">
        <div className="neu-raised-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#6655C8]">
          <Wand2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#24243A]">
            Create Birthday Poster
          </h1>
          <p className="mt-0.5 text-sm text-[#6E7087]">
            Enter the member’s name and upload a portrait to generate a 1080 × 1350 poster.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="member-name-input" className="block text-sm font-semibold text-[#24243A]">
            Member Name <span className="text-rose-500">*</span>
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
            className={`neu-inset w-full rounded-2xl px-4 py-3 text-sm font-medium text-[#24243A] placeholder:text-[#85869E] transition-all duration-200 focus:ring-2 ${
              nameError ? 'ring-2 ring-rose-400 focus:ring-rose-500' : 'focus:ring-[#6655C8]/45'
            }`}
          />
          <div className="flex items-center justify-between text-xs font-medium text-[#6E7087]">
            <span>Supports multi-word and Malayalam / Unicode names</span>
            <span>
              {memberName.trim().length}/{MAX_MEMBER_NAME_LENGTH}
            </span>
          </div>
          {!nameError && hasPhoto && !memberName.trim() && (
            <p
              role="status"
              className="neu-inset-sm rounded-xl px-3.5 py-2.5 text-xs font-medium text-amber-800"
            >
              Photograph uploaded — enter the member’s name above to render the poster.
            </p>
          )}
          {nameError && (
            <p
              id="member-name-error"
              role="alert"
              className="neu-inset-sm rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600"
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
          disabled={isRendering || isRemovingBg}
          className="neu-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Sparkles className="h-4 w-4 text-[#D8B779]" aria-hidden="true" />
          {isRemovingBg
            ? 'Removing Background...'
            : isRendering
              ? 'Generating Poster...'
              : 'Generate Poster'}
        </button>
      </div>
    </form>
  );
}
