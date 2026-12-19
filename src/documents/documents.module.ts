import { Module } from '@nestjs/common';
import { DocumentsService } from './documents.service.js';
import { DocumentsController } from './documents.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { BlueprintsModule } from '../blueprints/blueprints.module.js';
import { AiModule } from '../ai/ai.module.js';

@Module({
  imports: [AuthModule, BlueprintsModule, AiModule],
  providers: [DocumentsService],
  controllers: [DocumentsController]
})
export class DocumentsModule {}
