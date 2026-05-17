// Enterprise Business Rules — innermost layer

import { DenialReason } from './denial-reason.enum';

export class CheckInEntity {
  readonly id?: string;
  readonly contactId: string;
  readonly granted: boolean;
  readonly denialReason?: DenialReason;
  readonly method: 'barcode' | 'manual';
  readonly checkedInAt: Date;

  constructor(params: {
    contactId: string;
    granted: boolean;
    denialReason?: DenialReason;
    method?: 'barcode' | 'manual';
  }) {
    this.contactId = params.contactId;
    this.granted = params.granted;
    this.denialReason = params.denialReason;
    this.method = params.method ?? 'barcode';
    this.checkedInAt = new Date();
  }
}
