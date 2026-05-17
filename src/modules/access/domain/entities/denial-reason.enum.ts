// Enterprise Business Rules — innermost layer
// No dependencies on anything outside this file

export enum DenialReason {
  NO_PHOTO = 'no_photo',
  NO_WAIVER = 'no_waiver',
  NO_MEMBERSHIP = 'no_membership',
  MEMBERSHIP_EXPIRED = 'membership_expired',
  MEMBERSHIP_FROZEN = 'membership_frozen',
  VISITS_EXHAUSTED = 'visits_exhausted',
  INVALID_BARCODE = 'invalid_barcode',
}
