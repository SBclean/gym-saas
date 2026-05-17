// Application Business Rules — Data Access Interface (Step 3 in diagram)
// The use case depends on THIS interface, never on Prisma directly.
// Prisma implements this interface in the infrastructure layer.

import { CheckInEntity } from '../entities/check-in.entity';

export interface ContactSnapshot {
  id: string;
  name: string;
  photoUrl: string | null;
  hasSignedWaiver: boolean;
  membership: {
    status: string;
    endDate: Date | null;
    pass: { visitsRemaining: number } | null;
  } | null;
}

export const ACCESS_REPOSITORY = Symbol('ACCESS_REPOSITORY');

export interface IAccessRepository {
  // BarcodePool
  findContactByBarcodeCode(code: string): Promise<ContactSnapshot | null>;

  // CheckIn
  saveCheckIn(checkIn: CheckInEntity): Promise<void>;

  // Pass — decrement visit count atomically
  decrementVisitCount(contactId: string): Promise<void>;
}
