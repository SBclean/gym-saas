import { Module } from '@nestjs/common';
import { PrismaModule } from './shared/infrastructure/prisma.module';
import { AccessModule } from './modules/access/access.module';

@Module({
  imports: [
    PrismaModule,  // global — available to all modules
    AccessModule,
    // MembershipModule — next
    // TenantsModule   — next
    // PaymentsModule  — next
    // WaiversModule   — next
  ],
})
export class AppModule {}
