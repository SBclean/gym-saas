// Frameworks & Drivers — Data Access (Step 4 in diagram)
// This is the ONLY place Prisma is used in the access module.
// The use case never imports this file — it only knows the interface.

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma.service';
import {
  ContactSnapshot,
  IAccessRepository,
} from '../../domain/interfaces/access.repository.interface';
import { CheckInEntity } from '../../domain/entities/check-in.entity';

@Injectable()
export class PrismaAccessRepository implements IAccessRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findContactByBarcodeCode(code: string): Promise<ContactSnapshot | null> {
    // Find the barcode in the pool
    const barcodeEntry = await this.prisma.barcodePool.findUnique({
      where: { code },
    });

    if (!barcodeEntry || !barcodeEntry.isAssigned || !barcodeEntry.contactId) {
      return null;
    }

    // Load the full contact with everything needed for access checks
    const contact = await this.prisma.contact.findUnique({
      where: { id: barcodeEntry.contactId },
      include: {
        signedWaivers: {
          orderBy: { signedAt: 'desc' },
          take: 1,
        },
        memberships: {
          where: { status: { in: ['active', 'frozen'] } },
          orderBy: { startDate: 'desc' },
          take: 1,
          include: {
            pass: true,
          },
        },
      },
    });

    if (!contact) return null;

    const activeMembership = contact.memberships[0] ?? null;

    return {
      id: contact.id,
      name: contact.name,
      photoUrl: contact.photoUrl,
      hasSignedWaiver: contact.signedWaivers.length > 0,
      membership: activeMembership
        ? {
            status: activeMembership.status,
            endDate: activeMembership.endDate,
            pass: activeMembership.pass
              ? { visitsRemaining: activeMembership.pass.visitsRemaining }
              : null,
          }
        : null,
    };
  }

  async saveCheckIn(checkIn: CheckInEntity): Promise<void> {
    await this.prisma.checkIn.create({
      data: {
        contactId: checkIn.contactId,
        granted: checkIn.granted,
        denialReason: checkIn.denialReason ?? null,
        method: checkIn.method,
        checkedInAt: checkIn.checkedInAt,
      },
    });
  }

  async decrementVisitCount(contactId: string): Promise<void> {
    // Atomic decrement — prevents race condition if two scans hit simultaneously
    const membership = await this.prisma.membership.findFirst({
      where: {
        contactId,
        status: 'active',
      },
      include: { pass: true },
    });

    if (!membership?.pass) return;

    await this.prisma.pass.update({
      where: { membershipId: membership.id },
      data: { visitsRemaining: { decrement: 1 } },
    });
  }
}
