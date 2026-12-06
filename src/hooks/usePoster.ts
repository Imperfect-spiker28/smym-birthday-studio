import { useCallback, useEffect, useRef, useState } from 'react';
import { hasExistingTransparency, removePhotoBackground } from '../features/poster/backgroundRemover';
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
  removeBgEnabled: boolean;
  isRemovingBg: boolean;
  bgRemovalNotice: string | null;
  logoElement: HTMLImageElement | null;
  logoMissing: boolean;
  posterResult: PosterRenderResult | null;
  isRendering: boolean;
  renderError: string | null;
  setMemberName: (value: string) => void;
  setFraming: (next: PhotoFraming) => void;
  setRemoveBgEnabled: (enabled: boolean) => void;
  handleFileSelect: (file: File) => Promise<void>;
  removePhoto: () => void;
  generatePoster: () => Promise<boolean>;
}

export function usePoster(): UsePosterState {
  const [memberName, setMemberNameState] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [rawPhotoElement, setRawPhotoElement] = useState<HTMLImageElement | null>(null);
  const [cutoutPhotoElement, setCutoutPhotoElement] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [framing, setFraming] = useState<PhotoFraming>(DEFAULT_FRAMING);

  const [removeBgEnabled, setRemoveBgEnabledState] = useState<boolean>(true);
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);
  const [bgRemovalNotice, setBgRemovalNotice] = useState<string | null>(null);

  const [logoElement, setLogoElement] = useState<HTMLImageElement | null>(null);
  const [logoMissing, setLogoMissing] = useState<boolean>(false);

  const [posterResult, setPosterResult] = useState<PosterRenderResult | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const rawObjectUrlRef = useRef<string | null>(null);
  const cutoutObjectUrlRef = useRef<string | null>(null);
  const uploadRequestIdRef = useRef<number>(0);
  const renderRequestIdRef = useRef<number>(0);

  const activePhotoElement =
    removeBgEnabled && cutoutPhotoElement ? cutoutPhotoElement : rawPhotoElement;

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

  // Revoke any active object URLs on unmount
  useEffect(() => {
    return () => {
      if (rawObjectUrlRef.current) {
        URL.revokeObjectURL(rawObjectUrlRef.current);
      }
      if (cutoutObjectUrlRef.current) {
        URL.revokeObjectURL(cutoutObjectUrlRef.current);
      }
    };
  }, []);

  const setMemberName = useCallback((value: string) => {
    setMemberNameState(value);
    if (sanitizeMemberName(value)) {
      setNameError(null);
    }
  }, []);

  const setRemoveBgEnabled = useCallback((enabled: boolean) => {
    setRemoveBgEnabledState(enabled);
  }, []);

  const handleFileSelect = useCallback(async (file: File) => {
    const uploadReqId = ++uploadRequestIdRef.current;
    setUploadError(null);
    setBgRemovalNotice(null);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid image file.');
      return;
    }

    try {
      const { img, objectUrl } = await loadImageFromFile(file);
      if (uploadReqId !== uploadRequestIdRef.current) {
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (rawObjectUrlRef.current) {
        URL.revokeObjectURL(rawObjectUrlRef.current);
      }
      if (cutoutObjectUrlRef.current) {
        URL.revokeObjectURL(cutoutObjectUrlRef.current);
        cutoutObjectUrlRef.current = null;
      }

      rawObjectUrlRef.current = objectUrl;
      setPhotoFile(file);
      setPhotoPreviewUrl(objectUrl);
      setRawPhotoElement(img);
      setCutoutPhotoElement(null);
      setFraming(DEFAULT_FRAMING);
      setRenderError(null);

      // Skip background removal if uploaded PNG already has transparency
      if (hasExistingTransparency(img)) {
        setCutoutPhotoElement(img);
        setIsRemovingBg(false);
        return;
      }

      setIsRemovingBg(true);
      try {
        const cutout = await removePhotoBackground(file);
        if (uploadReqId !== uploadRequestIdRef.current) {
          URL.revokeObjectURL(cutout.objectUrl);
          return;
        }
        cutoutObjectUrlRef.current = cutout.objectUrl;
        setCutoutPhotoElement(cutout.img);
      } catch {
        if (uploadReqId === uploadRequestIdRef.current) {
          setBgRemovalNotice(
            'Could not remove background automatically; using the original photograph with soft edge blending.'
          );
        }
      } finally {
        if (uploadReqId === uploadRequestIdRef.current) {
          setIsRemovingBg(false);
        }
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to load the selected image.');
    }
  }, []);

  const removePhoto = useCallback(() => {
    uploadRequestIdRef.current++;
    if (rawObjectUrlRef.current) {
      URL.revokeObjectURL(rawObjectUrlRef.current);
      rawObjectUrlRef.current = null;
    }
    if (cutoutObjectUrlRef.current) {
      URL.revokeObjectURL(cutoutObjectUrlRef.current);
      cutoutObjectUrlRef.current = null;
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setRawPhotoElement(null);
    setCutoutPhotoElement(null);
    setUploadError(null);
    setBgRemovalNotice(null);
    setIsRemovingBg(false);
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

  // Live preview update when name, active photo, logo, or framing changes
  useEffect(() => {
    const nameCheck = validateMemberName(memberName);
    if (!activePhotoElement || !nameCheck.valid) {
      if (!activePhotoElement) {
        setPosterResult(null);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      void runRender(memberName, activePhotoElement, framing);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [memberName, activePhotoElement, framing, logoElement, runRender]);

  const generatePoster = useCallback(async (): Promise<boolean> => {
    const nameCheck = validateMemberName(memberName);
    if (!nameCheck.valid) {
      setNameError(nameCheck.error ?? 'Please enter a valid name.');
      return false;
    }
    setNameError(null);

    if (!activePhotoElement) {
      setUploadError('Please upload a member photograph first.');
      return false;
    }
    setUploadError(null);

    await runRender(memberName, activePhotoElement, framing);
    return true;
  }, [memberName, activePhotoElement, framing, runRender]);

  return {
    memberName,
    nameError,
    photoFile,
    photoPreviewUrl,
    uploadError,
    framing,
    removeBgEnabled,
    isRemovingBg,
    bgRemovalNotice,
    logoElement,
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
  };
}
