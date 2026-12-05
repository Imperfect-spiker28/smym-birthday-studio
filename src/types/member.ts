/**
 * Member input for Phase 1 manual poster creation.
 */
export interface MemberInput {
  name: string;
  photoFile: File | null;
  photoUrl: string | null;
}

/**
 * Future Phase 2: Google Sheets member row schema.
 * Kept here so automation pipelines can plug directly into the poster engine.
 */
export interface SheetMemberRecord {
  member_id: string;
  name: string;
  date_of_birth: string;
  photo_url: string;
  active: boolean;
}

export type PosterProcessingStatus = 'pending' | 'generated' | 'failed';
export type DeliveryStatus = 'pending' | 'sent' | 'failed' | 'skipped';

/**
 * Future Phase 2: Processing log entry for automated daily runs (Asia/Kolkata).
 */
export interface ProcessingLogEntry {
  memberId: string;
  birthdayDate: string;
  processedAt: string;
  posterStatus: PosterProcessingStatus;
  deliveryStatus: DeliveryStatus;
  errorDetails?: string;
}
