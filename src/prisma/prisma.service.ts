import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService 
    extends PrismaClient
    implements OnModuleInit, OnModuleDestroy
    {
        constructor() {
            const adapter = new PrismaPg({
                connectionString: process.env.DATABASE_URL
            });
            super({ adapter })
        }

        async onModuleInit() {
            return this.$connect()
        }

        async onModuleDestroy() {
            return this.$disconnect()
        }

        async withTenant<T>(
            tenantId: string,
            fn: (tx: Prisma.TransactionClient) => Promise<T>
        ): Promise<T> {
            return this.$transaction(async (tx) => {
                await tx.$executeRaw`SET LOCAL ROLE tenantbase_app`;
                await tx.$executeRaw`SELECT set_config('app.current_tenantId', ${tenantId}, true)`;
                return fn(tx);
            })
        }
    }
