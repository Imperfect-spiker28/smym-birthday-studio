import { Info } from 'lucide-react';
import { Header } from '../components/Header';
import { MemberForm } from '../components/MemberForm';
import { PosterActions } from '../components/PosterActions';
import { PosterPreview } from '../components/PosterPreview';
import { POSTER_ASSETS } from '../features/poster/posterConfig';
import { usePoster } from '../hooks/usePoster';

export function Home() {
  const {
    memberName,
    nameError,
    photoFile,
    photoPreviewUrl,
    uploadError,
    framing,
    removeBgEnabled,
    isRemovingBg,
    bgRemovalNotice,
    logoMissing,
    posterResult,
    isRendering,
    renderError,
    setMemberName,
    setFraming,
    setRemoveBgEnabled,
    handleFileSelect,
    removePhoto,
    generatePoster,
  } = usePoster();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header logoMissing={logoMissing} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {logoMissing && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:text-sm"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">Official SMYM logo not yet added</p>
              <p className="mt-0.5 text-amber-900/80">
                Place the official transparent PNG logo at{' '}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  public{POSTER_ASSETS.smymLogo}
                </code>{' '}
                to include it in the header and every generated poster.
              </p>
            </div>
          </div>
        )}

        <section
          id="create-poster"
          aria-label="Poster Workspace"
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8"
        >
          <div className="lg:col-span-5">
            <MemberForm
              memberName={memberName}
              nameError={nameError}
              photoPreviewUrl={photoPreviewUrl}
              photoFile={photoFile}
              uploadError={uploadError}
              framing={framing}
              removeBgEnabled={removeBgEnabled}
              isRemovingBg={isRemovingBg}
              bgRemovalNotice={bgRemovalNotice}
              isRendering={isRendering}
              onNameChange={setMemberName}
              onFileSelect={handleFileSelect}
              onRemovePhoto={removePhoto}
              onFramingChange={setFraming}
              onRemoveBgChange={setRemoveBgEnabled}
              onGenerate={generatePoster}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <PosterPreview
              posterResult={posterResult}
              isRendering={isRendering}
              isRemovingBg={isRemovingBg}
              renderError={renderError}
              memberName={memberName}
            />
            <PosterActions
              posterResult={posterResult}
              memberName={memberName}
              isRendering={isRendering}
              onRegenerate={generatePoster}
            />
          </div>
        </section>

        <section
          id="about"
          aria-labelledby="about-heading"
          className="mt-12 rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-xs sm:px-8 sm:py-7"
        >
          <h2 id="about-heading" className="text-base font-bold tracking-tight text-[#0B1E36]">
            SMYM Birthday Studio
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            A simple birthday poster creation tool developed for the Syro-Malabar Youth Movement to
            celebrate and share birthday wishes with its members.
          </p>
        </section>
      </main>
    </div>
  );
}
