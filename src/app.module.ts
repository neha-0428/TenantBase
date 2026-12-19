import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import { DocumentsModule } from './documents/documents.module.js';
import { UsersModule } from './users/users.module.js';
import { BlueprintsModule } from './blueprints/blueprints.module.js';
import { ServiceModule } from './service/service.module.js';
import { ControllerModule } from './controller/controller.module.js';
import { AiModule } from './ai/ai.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'tenant-base',
    }),
    ConfigModule.forRoot({ 
      isGlobal: true
    }),
    PrismaModule,
    AuthModule,
    DocumentsModule,
    UsersModule,
    BlueprintsModule,
    ServiceModule,
    ControllerModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
