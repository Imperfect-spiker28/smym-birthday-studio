export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const MAX_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_MEMBER_NAME_LENGTH = 80;

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function sanitizeMemberName(rawName: string): string {
  return rawName.trim().replace(/\s+/g, ' ');
}

export function validateMemberName(rawName: string): ValidationResult {
  const cleaned = sanitizeMemberName(rawName);
  if (!cleaned) {
    return {
      valid: false,
      error: 'Please enter the birthday person’s name.',
    };
  }
  if (cleaned.length > MAX_MEMBER_NAME_LENGTH) {
    return {
      valid: false,
      error: `Name must be ${MAX_MEMBER_NAME_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true };
}

export function validateImageFile(file: File): ValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidMime = (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type.toLowerCase());
  const hasValidExt = ACCEPTED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty. Please choose a valid image.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const maxMb = Math.round(MAX_IMAGE_SIZE_BYTES / (1024 * 1024));
    return {
      valid: false,
      error: `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is ${maxMb} MB.`,
    };
  }

  return { valid: true };
}
