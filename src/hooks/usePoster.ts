import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_FRAMING, loadImageElement, loadImageFromFile } from '../features/poster/imageProcessor';
import { POSTER_ASSETS } from '../features/poster/posterConfig';
import { renderBirthdayPoster } from '../features/poster/posterRenderer';
import type { PhotoFraming, PosterRenderResult } from '../types/poster';
import { sanitizeMemberName, validateImageFile, validateMemberName } from '../utils/validation';

export interface UsePosterState {
  memberName: string;
  nameError: string | null;
  photoFile: File | null;
  photoPreviewUrl: string | null;
  uploadError: string | null;
  framing: PhotoFraming;
  logoElement: HTMLImageElement | null;
  logoMissing: boolean;
  posterResult: PosterRenderResult | null;
  isRendering: boolean;
  renderError: string | null;
  setMemberName: (value: string) => void;
  setFraming: (next: PhotoFraming) => void;
  handleFileSelect: (file: File) => Promise<void>;
  removePhoto: () => void;
  generatePoster: () => Promise<boolean>;
}

export function usePoster(): UsePosterState {
  const [memberName, setMemberNameState] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoElement, setPhotoElement] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [framing, setFraming] = useState<PhotoFraming>(DEFAULT_FRAMING);

  const [logoElement, setLogoElement] = useState<HTMLImageElement | null>(null);
  const [logoMissing, setLogoMissing] = useState<boolean>(false);

  const [posterResult, setPosterResult] = useState<PosterRenderResult | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const objectUrlRef = useRef<string | null>(null);
  const renderRequestIdRef = useRef<number>(0);

  // Load centralized official SMYM logo once on mount
  useEffect(() => {
    let active = true;
    loadImageElement(POSTER_ASSETS.smymLogo)
      .then((img) => {
        if (active) {
          setLogoElement(img);
          setLogoMissing(false);
        }
      })
      .catch(() => {
        if (active) {
          setLogoElement(null);
          setLogoMissing(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Revoke any active object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const setMemberName = useCallback((value: string) => {
    setMemberNameState(value);
    if (sanitizeMemberName(value)) {
      setNameError(null);
    }
  }, []);

  const handleFileSelect = useCallback(async (file: File) => {
    setUploadError(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid image file.');
      return;
    }

    try {
      const { img, objectUrl } = await loadImageFromFile(file);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = objectUrl;
      setPhotoFile(file);
      setPhotoPreviewUrl(objectUrl);
      setPhotoElement(img);
      setFraming(DEFAULT_FRAMING);
      setRenderError(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to load the selected image.');
    }
  }, []);

  const removePhoto = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoElement(null);
    setUploadError(null);
    setPosterResult(null);
    setRenderError(null);
    setFraming(DEFAULT_FRAMING);
  }, []);

  const runRender = useCallback(
    async (name: string, photo: HTMLImageElement, currentFraming: PhotoFraming) => {
      const reqId = ++renderRequestIdRef.current;
      setIsRendering(true);
      setRenderError(null);

      try {
        const result = await renderBirthdayPoster({
          memberName: name,
          photoSource: photo,
          logoSource: logoElement,
          framing: currentFraming,
        });
        if (reqId === renderRequestIdRef.current) {
          setPosterResult(result);
        }
      } catch (err) {
        if (reqId === renderRequestIdRef.current) {
          setRenderError(err instanceof Error ? err.message : 'Failed to render poster.');
        }
      } finally {
        if (reqId === renderRequestIdRef.current) {
          setIsRendering(false);
        }
      }
    },
    [logoElement]
  );

  // Live preview update when name, photo, logo, or framing changes
  useEffect(() => {
    const nameCheck = validateMemberName(memberName);
    if (!photoElement || !nameCheck.valid) {
      if (!photoElement) {
        setPosterResult(null);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      void runRender(memberName, photoElement, framing);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [memberName, photoElement, framing, logoElement, runRender]);

  const generatePoster = useCallback(async (): Promise<boolean> => {
    const nameCheck = validateMemberName(memberName);
    if (!nameCheck.valid) {
      setNameError(nameCheck.error ?? 'Please enter a valid name.');
      return false;
    }
    setNameError(null);

    if (!photoElement) {
      setUploadError('Please upload a member photograph first.');
      return false;
    }
    setUploadError(null);

    await runRender(memberName, photoElement, framing);
    return true;
  }, [memberName, photoElement, framing, runRender]);

  return {
    memberName,
    nameError,
    photoFile,
    photoPreviewUrl,
    uploadError,
    framing,
    logoElement,
    logoMissing,
    posterResult,
    isRendering,
    renderError,
    setMemberName,
    setFraming,
    handleFileSelect,
    removePhoto,
    generatePoster,
  };
}
