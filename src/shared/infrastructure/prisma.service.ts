import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

// PrismaClient is generated at build time via `npx prisma generate`
// Import it dynamically so TypeScript doesn't error when client isn't generated yet
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require('@prisma/client');

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
