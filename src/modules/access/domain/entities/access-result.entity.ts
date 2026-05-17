// Enterprise Business Rules — innermost layer

import { DenialReason } from './denial-reason.enum';

export class AccessResult {
  readonly granted: boolean;
  readonly contactId?: string;
  readonly memberName?: string;
  readonly photoUrl?: string;
  readonly denialReason?: DenialReason;
  readonly checkedInAt: Date;

  constructor(params: {
    granted: boolean;
    contactId?: string;
    memberName?: string;
    photoUrl?: string;
    denialReason?: DenialReason;
  }) {
    this.granted = params.granted;
    this.contactId = params.contactId;
    this.memberName = params.memberName;
    this.photoUrl = params.photoUrl;
    this.denialReason = params.denialReason;
    this.checkedInAt = new Date();
  }
}

// Separate factory avoids the 'import type' issue with decorated classes
export class AccessResultFactory {
  static grant(params: {
    contactId: string;
    memberName: string;
    photoUrl: string;
  }): AccessResult {
    return new AccessResult({ granted: true, ...params });
  }

  static deny(reason: DenialReason): AccessResult {
    return new AccessResult({ granted: false, denialReason: reason });
  }
}
