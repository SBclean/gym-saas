// Application Business Rules — Use Case Interactor (Step 5/6 in diagram)

import { Inject, Injectable } from '@nestjs/common';
import { AccessResult, AccessResultFactory } from '../../domain/entities/access-result.entity';
import { CheckInEntity } from '../../domain/entities/check-in.entity';
import { DenialReason } from '../../domain/entities/denial-reason.enum';
import { ACCESS_REPOSITORY } from '../../domain/interfaces/access.repository.interface';
import type { IAccessRepository } from '../../domain/interfaces/access.repository.interface';
import { ValidateEntryInputDto } from '../dtos/validate-entry.dto';

export interface IValidateEntryUseCase {
  execute(input: ValidateEntryInputDto): Promise<AccessResult>;
}

@Injectable()
export class ValidateEntryUseCase implements IValidateEntryUseCase {
  constructor(
    @Inject(ACCESS_REPOSITORY)
    private readonly accessRepository: IAccessRepository,
  ) {}

  async execute(input: ValidateEntryInputDto): Promise<AccessResult> {
    const method: 'barcode' | 'manual' = input.method ?? 'barcode';

    const contact = await this.accessRepository.findContactByBarcodeCode(
      input.barcodeCode,
    );

    if (!contact) {
      return AccessResultFactory.deny(DenialReason.INVALID_BARCODE);
    }

    if (!contact.photoUrl) {
      await this.logCheckIn(contact.id, DenialReason.NO_PHOTO, method);
      return AccessResultFactory.deny(DenialReason.NO_PHOTO);
    }

    if (!contact.hasSignedWaiver) {
      await this.logCheckIn(contact.id, DenialReason.NO_WAIVER, method);
      return AccessResultFactory.deny(DenialReason.NO_WAIVER);
    }

    if (!contact.membership) {
      await this.logCheckIn(contact.id, DenialReason.NO_MEMBERSHIP, method);
      return AccessResultFactory.deny(DenialReason.NO_MEMBERSHIP);
    }

    const { status, endDate, pass } = contact.membership;

    if (status === 'frozen') {
      await this.logCheckIn(contact.id, DenialReason.MEMBERSHIP_FROZEN, method);
      return AccessResultFactory.deny(DenialReason.MEMBERSHIP_FROZEN);
    }

    if (status !== 'active') {
      await this.logCheckIn(contact.id, DenialReason.NO_MEMBERSHIP, method);
      return AccessResultFactory.deny(DenialReason.NO_MEMBERSHIP);
    }

    if (endDate && new Date() > endDate) {
      await this.logCheckIn(contact.id, DenialReason.MEMBERSHIP_EXPIRED, method);
      return AccessResultFactory.deny(DenialReason.MEMBERSHIP_EXPIRED);
    }

    if (pass !== null && pass.visitsRemaining <= 0) {
      await this.logCheckIn(contact.id, DenialReason.VISITS_EXHAUSTED, method);
      return AccessResultFactory.deny(DenialReason.VISITS_EXHAUSTED);
    }

    await this.logCheckIn(contact.id, undefined, method, true);

    if (pass !== null) {
      await this.accessRepository.decrementVisitCount(contact.id);
    }

    return AccessResultFactory.grant({
      contactId: contact.id,
      memberName: contact.name,
      photoUrl: contact.photoUrl as string,
    });
  }

  private async logCheckIn(
    contactId: string,
    denialReason: DenialReason | undefined,
    method: 'barcode' | 'manual',
    granted = false,
  ): Promise<void> {
    const checkIn = new CheckInEntity({ contactId, granted, denialReason, method });
    await this.accessRepository.saveCheckIn(checkIn);
  }
}
