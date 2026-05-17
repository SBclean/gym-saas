// This is where NestJS dependency injection is configured.
// This is the ONLY place the concrete Prisma repository is referenced.
// The use case only knows about the interface token (ACCESS_REPOSITORY).

import { Module } from '@nestjs/common';
import { AccessController } from './infrastructure/controllers/access.controller';
import { ValidateEntryUseCase } from './application/use-cases/validate-entry.use-case';
import { PrismaAccessRepository } from './infrastructure/repositories/prisma-access.repository';
import { ACCESS_REPOSITORY } from './domain/interfaces/access.repository.interface';

@Module({
  controllers: [AccessController],
  providers: [
    ValidateEntryUseCase,
    // This is the dependency inversion in action:
    // When the use case asks for ACCESS_REPOSITORY, NestJS gives it PrismaAccessRepository.
    // To swap to a different database, only change this line.
    {
      provide: ACCESS_REPOSITORY,
      useClass: PrismaAccessRepository,
    },
  ],
})
export class AccessModule {}
